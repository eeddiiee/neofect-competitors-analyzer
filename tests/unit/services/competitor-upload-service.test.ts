import { afterEach, describe, expect, it, vi } from 'vitest';

import { ingestCompetitorCsv } from '@/services/ingestion/upload-service';

const SAMPLE_CSV = `competitor_name,company_hq,product_code,product_name,category,remote_rehab_support,fda_status,hcpcs_candidate,msrp_usd
GripAble,United Kingdom,GRIP-001,GripAble Pro,Hand Rehab,true,Class II,E1399,14999`;

describe('ingestCompetitorCsv', () => {
  const repository = {
    upsertCompetitors: vi.fn(async () => undefined),
    upsertProducts: vi.fn(async () => undefined),
    insertRegulatoryProfiles: vi.fn(async () => undefined),
    insertPricingSnapshots: vi.fn(async () => undefined),
  };

  const logger = {
    info: vi.fn(),
    error: vi.fn(),
  };

  afterEach(() => {
    vi.restoreAllMocks();
    repository.upsertCompetitors.mockClear();
    repository.upsertProducts.mockClear();
    repository.insertRegulatoryProfiles.mockClear();
    repository.insertPricingSnapshots.mockClear();
    logger.info.mockClear();
    logger.error.mockClear();
  });

  it('파싱 결과를 순차적으로 저장소에 전달한다', async () => {
    await ingestCompetitorCsv(SAMPLE_CSV, { repository, logger });

    expect(repository.upsertCompetitors).toHaveBeenCalledTimes(1);
    expect(repository.upsertCompetitors.mock.calls[0][0]).toHaveLength(1);

    expect(repository.upsertProducts).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ productCode: 'GRIP-001' }),
      ]),
    );

    expect(repository.insertRegulatoryProfiles).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ productCode: 'GRIP-001' }),
      ]),
    );

    expect(repository.insertPricingSnapshots).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ productCode: 'GRIP-001' }),
      ]),
    );

    expect(logger.info).toHaveBeenCalledWith('CSV 파싱 완료', {
      records: 1,
    });
  });

  it('저장 과정에서 오류가 발생하면 메시지를 래핑해 던진다', async () => {
    repository.upsertCompetitors.mockRejectedValueOnce(new Error('duplicate key'));

    await expect(ingestCompetitorCsv(SAMPLE_CSV, { repository, logger })).rejects.toThrow(
      /competitor 저장 중 오류/,
    );

    expect(logger.error).toHaveBeenCalledWith('competitor 저장 중 오류', {
      message: 'duplicate key',
    });
  });
});
