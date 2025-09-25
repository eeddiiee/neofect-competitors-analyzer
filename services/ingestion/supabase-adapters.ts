import type { SupabaseClient } from '@supabase/supabase-js';

import type { SessionUpdater, StorageAdapter } from './upload-processor';

export type SupabaseStorageOptions = {
  supabase: SupabaseClient;
  bucket: string;
};

export function createSupabaseStorageAdapter({
  supabase,
  bucket,
}: SupabaseStorageOptions): StorageAdapter {
  return {
    async downloadText(path) {
      const { data, error } = await supabase.storage.from(bucket).download(path);
      if (error) {
        throw new Error(`storage download 실패: ${error.message}`);
      }
      if (!data) {
        throw new Error('storage download 실패: empty response');
      }
      return data.text();
    },
  };
}

export type SupabaseSessionUpdaterOptions = {
  supabase: SupabaseClient;
};

export function createSupabaseSessionUpdater({
  supabase,
}: SupabaseSessionUpdaterOptions): SessionUpdater {
  return {
    async markProcessing(sessionId) {
      await assertSuccess(
        supabase
          .from('upload_sessions')
          .update({ status: 'processing', error_details: null })
          .eq('id', sessionId),
        'processing 업데이트 실패',
      );
    },
    async markSuccess(sessionId, stats) {
      await assertSuccess(
        supabase
          .from('upload_sessions')
          .update({
            status: 'processed',
            completed_at: new Date().toISOString(),
            error_details: null,
            processed_competitors: stats.competitors,
            processed_products: stats.products,
            processed_regulatory_profiles: stats.regulatoryProfiles,
            processed_pricing_snapshots: stats.pricingSnapshots,
          })
          .eq('id', sessionId),
        'success 업데이트 실패',
      );
    },
    async markFailure(sessionId, reason) {
      await assertSuccess(
        supabase
          .from('upload_sessions')
          .update({
            status: 'failed',
            completed_at: new Date().toISOString(),
            error_details: { message: reason },
          })
          .eq('id', sessionId),
        'failure 업데이트 실패',
      );
    },
  };

  async function assertSuccess(
    resultPromise: Promise<{ error: null | { message: string } }>,
    context: string,
  ) {
    const { error } = await resultPromise;
    if (error) {
      throw new Error(`${context}: ${error.message}`);
    }
  }
}
