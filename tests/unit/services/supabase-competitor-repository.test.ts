import { describe, expect, it, vi } from 'vitest';

import { createSupabaseCompetitorRepository } from '@/services/ingestion/supabase-repository';

const samplePayload = {
  competitors: [
    { companyName: 'GripAble', hqCountry: 'United Kingdom' },
  ],
  products: [
    {
      competitorName: 'GripAble',
      productCode: 'GRIP-001',
      productName: 'GripAble Pro',
      category: 'Hand Rehab',
      remoteRehabSupport: true,
    },
  ],
  regulatoryProfiles: [
    {
      productCode: 'GRIP-001',
      fdaStatus: 'Class II',
      hcpcsCandidate: 'E1399',
    },
  ],
  pricingSnapshots: [
    {
      productCode: 'GRIP-001',
      msrpUsd: 14999,
    },
  ],
};

describe('createSupabaseCompetitorRepository', () => {
  it('competitors upsert를 company_name 충돌 기준으로 호출하고 ID를 캐시한다', async () => {
    const supabase = makeSupabaseMock({
      competitorSelectData: [
        { id: 'uuid-grip', company_name: 'GripAble' },
      ],
    });
    const repository = createSupabaseCompetitorRepository({ supabase });

    await repository.upsertCompetitors(samplePayload.competitors);

    expect(supabase.from).toHaveBeenCalledWith('competitors');
    expect(supabase.mockTables.competitors.upsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ company_name: 'GripAble', hq_country: 'United Kingdom' }),
      ]),
      { onConflict: 'company_name' },
    );
    expect(supabase.mockTables.competitors.select).toHaveBeenCalledWith('id, company_name');
    expect(supabase.selectIn).toHaveBeenCalledWith('company_name', ['GripAble']);
  });

  it('products upsert 시 product_code를 onConflict로 사용한다', async () => {
    const supabase = makeSupabaseMock({
      competitorSelectData: [
        { id: 'uuid-grip', company_name: 'GripAble' },
      ],
    });
    const repository = createSupabaseCompetitorRepository({ supabase });

    await repository.upsertCompetitors(samplePayload.competitors);
    await repository.upsertProducts(samplePayload.products);

    expect(supabase.mockTables.products.upsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ competitor_id: 'uuid-grip', product_code: 'GRIP-001' }),
      ]),
      { onConflict: 'product_code' },
    );
  });

  it('regulatory와 pricing은 product_code 기준으로 upsert/insert 한다', async () => {
    const supabase = makeSupabaseMock();
    const repository = createSupabaseCompetitorRepository({ supabase });

    await repository.insertRegulatoryProfiles(samplePayload.regulatoryProfiles);
    await repository.insertPricingSnapshots(samplePayload.pricingSnapshots);

    expect(supabase.mockTables.regulatory_profiles.upsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ product_code: 'GRIP-001', fda_status: 'Class II' }),
      ]),
      { onConflict: 'product_code' },
    );

    expect(supabase.mockTables.pricing_snapshots.insert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ product_code: 'GRIP-001', msrp: 14999 }),
      ]),
    );
  });
});

type SupabaseMockOptions = {
  competitorSelectData?: Array<{ id: string; company_name: string }>;
};

function makeSupabaseMock({ competitorSelectData = [] }: SupabaseMockOptions = {}) {
  const selectIn = vi.fn(async (_: string, values: string[]) => ({
    data: competitorSelectData.filter((row) => values.includes(row.company_name)),
    error: null,
  }));

  const tables = {
    competitors: {
      upsert: vi.fn(async () => ({ data: [], error: null })),
      select: vi.fn(() => ({
        in: selectIn,
      })),
    },
    products: {
      upsert: vi.fn(async () => ({ data: [], error: null })),
    },
    regulatory_profiles: {
      upsert: vi.fn(async () => ({ data: [], error: null })),
    },
    pricing_snapshots: {
      insert: vi.fn(async () => ({ data: [], error: null })),
    },
  } as const;

  const from = vi.fn((table: keyof typeof tables) => tables[table]);

  return {
    from,
    mockTables: tables,
    selectIn,
  };
}
