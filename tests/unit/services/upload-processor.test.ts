import { afterEach, describe, expect, it, vi } from 'vitest';

import { processUploadSession } from '@/services/ingestion/upload-processor';

const CSV_TEXT = `competitor_name,company_hq,product_code,product_name,category,remote_rehab_support,fda_status,hcpcs_candidate,msrp_usd
GripAble,United Kingdom,GRIP-001,GripAble Pro,Hand Rehab,true,Class II,E1399,14999`;

describe('processUploadSession', () => {
  const storage = {
    downloadText: vi.fn(async () => CSV_TEXT),
  };
  const repository = {
    upsertCompetitors: vi.fn(async () => undefined),
    upsertProducts: vi.fn(async () => undefined),
    insertRegulatoryProfiles: vi.fn(async () => undefined),
    insertPricingSnapshots: vi.fn(async () => undefined),
  };
  const sessionUpdater = {
    markProcessing: vi.fn(async () => undefined),
    markSuccess: vi.fn(async () => undefined),
    markFailure: vi.fn(async () => undefined),
  };
  const logger = {
    info: vi.fn(),
    error: vi.fn(),
  };

  afterEach(() => {
    vi.restoreAllMocks();
    storage.downloadText.mockClear();
    sessionUpdater.markProcessing.mockClear();
    sessionUpdater.markSuccess.mockClear();
    sessionUpdater.markFailure.mockClear();
    repository.upsertCompetitors.mockClear();
    repository.upsertProducts.mockClear();
    repository.insertRegulatoryProfiles.mockClear();
    repository.insertPricingSnapshots.mockClear();
    logger.info.mockClear();
    logger.error.mockClear();
  });

  it('CSV 다운로드부터 세션 성공 업데이트까지 처리한다', async () => {
    await processUploadSession({
      sessionId: 'session-123',
      storagePath: 'competitor-files/demo.csv',
      storage,
      repository,
      sessionUpdater,
      logger,
    });

    expect(sessionUpdater.markProcessing).toHaveBeenCalledWith('session-123');
    expect(storage.downloadText).toHaveBeenCalledWith('competitor-files/demo.csv');
    expect(repository.upsertCompetitors).toHaveBeenCalled();
    expect(sessionUpdater.markSuccess).toHaveBeenCalledWith(
      'session-123',
      expect.objectContaining({ competitors: 1, products: 1 }),
    );
    expect(logger.info).toHaveBeenLastCalledWith('업로드 처리 성공', {
      sessionId: 'session-123',
      competitors: 1,
      products: 1,
      regulatoryProfiles: 1,
      pricingSnapshots: 1,
    });
  });

  it('CSV 다운로드 실패 시 세션을 실패 상태로 마킹한다', async () => {
    storage.downloadText.mockRejectedValueOnce(new Error('not found'));

    await expect(
      processUploadSession({
        sessionId: 'session-124',
        storagePath: 'competitor-files/missing.csv',
        storage,
        repository,
        sessionUpdater,
        logger,
      }),
    ).rejects.toThrow(/download/i);

    expect(sessionUpdater.markFailure).toHaveBeenCalledWith('session-124', expect.any(String));
    expect(logger.error).toHaveBeenCalledWith('업로드 처리 실패', expect.objectContaining({ sessionId: 'session-124' }));
  });

  it('ingest 에러 시 실패 처리한다', async () => {
    repository.upsertCompetitors.mockRejectedValueOnce(new Error('duplicate company'));

    await expect(
      processUploadSession({
        sessionId: 'session-125',
        storagePath: 'competitor-files/demo.csv',
        storage,
        repository,
        sessionUpdater,
        logger,
      }),
    ).rejects.toThrow(/ingest/i);

    expect(sessionUpdater.markFailure).toHaveBeenCalledWith(
      'session-125',
      expect.stringMatching(/duplicate company/),
    );
  });
});
