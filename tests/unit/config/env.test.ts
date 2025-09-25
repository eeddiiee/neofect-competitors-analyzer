import { describe, expect, it } from 'vitest';

import { validateEnv } from '@/lib/utils/env';

const baseEnv = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://demo.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
  NEXTAUTH_SECRET: 'super-secret',
  OPENAI_API_KEY: 'sk-openai',
  OPENAI_MODEL: 'gpt-4o',
  UPLOAD_SIGNING_BUCKET: 'competitor-files',
  UPLOAD_MAX_SIZE_BYTES: '5242880',
  COMMUNITY_WEBHOOK_TOKEN: 'community-token',
  UPSTASH_REDIS_REST_URL: 'https://demo.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'redis-token',
  ENABLE_FAKE_AUTH: 'true',
};

describe('validateEnv', () => {
  it('returns parsed values for a valid environment', () => {
    const result = validateEnv(baseEnv);

    expect(result.UPLOAD_MAX_SIZE_BYTES).toBe(5_242_880);
    expect(result.ENABLE_FAKE_AUTH).toBe(true);
  });

  it('throws when required variables are missing', () => {
    expect(() => validateEnv({ ...baseEnv, OPENAI_API_KEY: undefined })).toThrow(
      /OPENAI_API_KEY/
    );
  });

  it('throws when upload size is invalid', () => {
    expect(() => validateEnv({ ...baseEnv, UPLOAD_MAX_SIZE_BYTES: '-1' })).toThrow(
      /UPLOAD_MAX_SIZE_BYTES/
    );
  });
});
