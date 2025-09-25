import { describe, expect, it, vi, beforeEach } from 'vitest';

import { POST } from '@/app/api/upload-sessions/[sessionId]/complete/route';

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: vi.fn(() => ({
      storage: { from: vi.fn(() => ({ download: vi.fn() })) },
      from: vi.fn(() => ({ update: vi.fn(() => ({ eq: vi.fn(async () => ({ error: null })) })) })),
    })),
  };
});

const storageAdapter = {
  downloadText: vi.fn(async () => 'csv-data'),
};

const sessionUpdater = {
  markProcessing: vi.fn(async () => undefined),
  markSuccess: vi.fn(async () => undefined),
  markFailure: vi.fn(async () => undefined),
};

const repository = {
  upsertCompetitors: vi.fn(async () => undefined),
  upsertProducts: vi.fn(async () => undefined),
  insertRegulatoryProfiles: vi.fn(async () => undefined),
  insertPricingSnapshots: vi.fn(async () => undefined),
};

vi.mock('@/services/ingestion/supabase-repository', () => ({
  createSupabaseCompetitorRepository: vi.fn(() => repository),
}));

vi.mock('@/services/ingestion/supabase-adapters', () => ({
  createSupabaseStorageAdapter: vi.fn(() => storageAdapter),
  createSupabaseSessionUpdater: vi.fn(() => sessionUpdater),
}));

vi.mock('@/services/ingestion/upload-processor', () => ({
  processUploadSession: vi.fn(async () => ({
    competitors: 1,
    products: 1,
    regulatoryProfiles: 1,
    pricingSnapshots: 1,
  })),
}));

const { processUploadSession } = await import('@/services/ingestion/upload-processor');
const processUploadSessionMock = processUploadSession as unknown as vi.Mock;

describe('POST /api/upload-sessions/[sessionId]/complete', () => {
  beforeEach(() => {
    processUploadSessionMock.mockClear();
    storageAdapter.downloadText.mockClear();
    sessionUpdater.markProcessing.mockClear();
    sessionUpdater.markSuccess.mockClear();
    sessionUpdater.markFailure.mockClear();
    repository.upsertCompetitors.mockClear();
    repository.upsertProducts.mockClear();
    repository.insertRegulatoryProfiles.mockClear();
    repository.insertPricingSnapshots.mockClear();

    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://demo.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role';
    process.env.NEXTAUTH_SECRET = 'secret';
    process.env.OPENAI_API_KEY = 'sk-key';
    process.env.UPLOAD_SIGNING_BUCKET = 'competitor-files';
    process.env.UPSTASH_REDIS_REST_URL = 'https://example.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'redis-token';
    process.env.COMMUNITY_WEBHOOK_TOKEN = 'community-token';
  });

  it('정상 처리 시 stats를 반환한다', async () => {
    processUploadSessionMock.mockResolvedValueOnce({
      competitors: 1,
      products: 1,
      regulatoryProfiles: 1,
      pricingSnapshots: 1,
    });

    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storagePath: 'competitor-files/demo.csv' }),
    });

    const response = await POST(req, { params: { sessionId: 'session-1' } });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toMatchObject({ status: 'processed', stats: { competitors: 1 } });
    expect(processUploadSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: 'session-1', storagePath: 'competitor-files/demo.csv' }),
    );
  });

  it('processUploadSession에서 예외가 발생하면 500을 반환한다', async () => {
    processUploadSessionMock.mockRejectedValueOnce(new Error('ingest failed'));

    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storagePath: 'competitor-files/demo.csv' }),
    });

    const response = await POST(req, { params: { sessionId: 'session-2' } });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toMatch(/ingest failed/);
  });
});
