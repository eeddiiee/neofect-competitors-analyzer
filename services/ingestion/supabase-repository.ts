import type { SupabaseClient } from '@supabase/supabase-js';

import type {
  CompetitorUpsert,
  PricingUpsert,
  ProductUpsert,
  RegulatoryUpsert,
} from './competitor-normalizer';
import type { CompetitorRepository } from './upload-service';

export type SupabaseRepositoryDeps = {
  supabase: SupabaseClient;
};

type UpsertParams<T> = {
  table: string;
  rows: T[];
  onConflict?: string;
};

export function createSupabaseCompetitorRepository({
  supabase,
}: SupabaseRepositoryDeps): CompetitorRepository {
  const competitorIdCache = new Map<string, string>();

  return {
    async upsertCompetitors(rows) {
      const formatted = rows.map(mapCompetitor);
      await upsert({
        table: 'competitors',
        rows: formatted,
        onConflict: 'company_name',
      });

      await refreshCompetitorIds(formatted.map((row) => row.company_name));
    },
    async upsertProducts(rows) {
      await ensureCompetitorIds(rows.map((row) => row.competitorName));
      await upsert({
        table: 'products',
        rows: rows.map((row) => mapProduct(row, competitorIdCache.get(row.competitorName))),
        onConflict: 'product_code',
      });
    },
    async insertRegulatoryProfiles(rows) {
      await upsert({
        table: 'regulatory_profiles',
        rows: rows.map(mapRegulatoryProfile),
        onConflict: 'product_code',
      });
    },
    async insertPricingSnapshots(rows) {
      if (rows.length === 0) return;
      const formatted = rows.map(mapPricingSnapshot);
      const { error } = await supabase.from('pricing_snapshots').insert(formatted);
      if (error) {
        throw new Error(`pricing_snapshots insert 실패: ${error.message}`);
      }
    },
  };

  async function upsert<T>({ table, rows, onConflict }: UpsertParams<T>) {
    if (rows.length === 0) return;
    const { error } = await supabase.from(table).upsert(rows, { onConflict });
    if (error) {
      throw new Error(`${table} upsert 실패: ${error.message}`);
    }
  }

  async function refreshCompetitorIds(companyNames: string[]) {
    const uniqueNames = Array.from(new Set(companyNames.filter(Boolean)));
    if (uniqueNames.length === 0) return;

    const { data, error } = await supabase
      .from('competitors')
      .select('id, company_name')
      .in('company_name', uniqueNames);

    if (error) {
      throw new Error(`competitors select 실패: ${error.message}`);
    }

    for (const row of data ?? []) {
      if (row?.company_name && row?.id) {
        competitorIdCache.set(row.company_name, row.id);
      }
    }
  }

  async function ensureCompetitorIds(companyNames: string[]) {
    const missing = Array.from(
      new Set(companyNames.filter((name) => name && !competitorIdCache.has(name))),
    );
    if (missing.length === 0) return;
    await refreshCompetitorIds(missing);
  }
}

function mapCompetitor(row: CompetitorUpsert) {
  return {
    company_name: row.companyName,
    hq_country: row.hqCountry ?? null,
  };
}

function mapProduct(row: ProductUpsert, competitorId?: string) {
  return {
    product_code: row.productCode,
    product_name: row.productName,
    category: row.category,
    remote_rehab_support: row.remoteRehabSupport,
    competitor_id: competitorId ?? null,
  };
}

function mapRegulatoryProfile(row: RegulatoryUpsert) {
  return {
    product_code: row.productCode,
    fda_status: row.fdaStatus,
    hcpcs_candidate: row.hcpcsCandidate ?? null,
  };
}

function mapPricingSnapshot(row: PricingUpsert) {
  return {
    product_code: row.productCode,
    msrp: row.msrpUsd ?? null,
  };
}
