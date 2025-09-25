import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default('gpt-4o'),
  UPLOAD_SIGNING_BUCKET: z.string().min(1),
  UPLOAD_MAX_SIZE_BYTES: z
    .union([z.string(), z.number()])
    .optional()
    .transform((value) => {
      if (value == null) {
        return 5_242_880;
      }
      const numeric = typeof value === 'number' ? value : Number.parseInt(value, 10);
      if (Number.isNaN(numeric) || numeric <= 0) {
        throw new Error('UPLOAD_MAX_SIZE_BYTES must be a positive integer');
      }
      return numeric;
    }),
  COMMUNITY_WEBHOOK_TOKEN: z.string().min(1),
  UPSTASH_REDIS_REST_URL: z.string().url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
  ENABLE_FAKE_AUTH: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  return envSchema.parse(source);
}
