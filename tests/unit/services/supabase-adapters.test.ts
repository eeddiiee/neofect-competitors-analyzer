import { describe, expect, it, vi } from 'vitest';

import {
  createSupabaseSessionUpdater,
  createSupabaseStorageAdapter,
} from '@/services/ingestion/supabase-adapters';

function makeSupabaseMock() {
  const storageDownload = vi.fn(async () => ({
    data: { text: async () => 'csv data' },
    error: null,
  }));
  const storageFrom = vi.fn(() => ({ download: storageDownload }));

  const eq = vi.fn(async () => ({ error: null }));
  const update = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ update }));

  return {
    storage: {
      from: storageFrom,
    },
    from,
    __mocks: {
      storageDownload,
      update,
      eq,
    },
  };
}

describe('createSupabaseStorageAdapter', () => {
  it('downloads text from storage bucket', async () => {
    const supabase = makeSupabaseMock();
    const adapter = createSupabaseStorageAdapter({ supabase: supabase as any, bucket: 'competitor-files' });

    const text = await adapter.downloadText('demo.csv');

    expect(text).toBe('csv data');
    expect(supabase.storage.from).toHaveBeenCalledWith('competitor-files');
    expect(supabase.__mocks.storageDownload).toHaveBeenCalledWith('demo.csv');
  });
});

describe('createSupabaseSessionUpdater', () => {
  it('updates upload_sessions 상태를 변경한다', async () => {
    const supabase = makeSupabaseMock();
    const updater = createSupabaseSessionUpdater({ supabase: supabase as any });

    await updater.markProcessing('session-1');
    await updater.markSuccess('session-1', {
      competitors: 1,
      products: 1,
      regulatoryProfiles: 1,
      pricingSnapshots: 1,
    });
    await updater.markFailure('session-1', '에러');

    expect(supabase.from).toHaveBeenCalledWith('upload_sessions');
    expect(supabase.__mocks.update).toHaveBeenCalled();
    const successUpdatePayload = supabase.__mocks.update.mock.calls[1][0];
    expect(successUpdatePayload).toMatchObject({
      processed_competitors: 1,
      processed_products: 1,
      processed_regulatory_profiles: 1,
      processed_pricing_snapshots: 1,
    });
  });

  it('오류 발생 시 예외를 던진다', async () => {
    const supabase = makeSupabaseMock();
    supabase.__mocks.eq.mockResolvedValueOnce({ error: { message: 'db error' } });

    const updater = createSupabaseSessionUpdater({ supabase: supabase as any });

    await expect(updater.markProcessing('session-2')).rejects.toThrow(/processing 업데이트 실패/);
  });
});
