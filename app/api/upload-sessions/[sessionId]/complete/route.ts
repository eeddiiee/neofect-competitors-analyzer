import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { validateEnv } from '@/lib/utils/env';
import { processUploadSession } from '@/services/ingestion/upload-processor';
import { createSupabaseCompetitorRepository } from '@/services/ingestion/supabase-repository';
import {
  createSupabaseSessionUpdater,
  createSupabaseStorageAdapter,
} from '@/services/ingestion/supabase-adapters';

const bodySchema = z.object({
  storagePath: z.string().min(1, 'storagePath is required'),
});

type RouteParams = {
  params: {
    sessionId: string;
  };
};

export async function POST(request: Request, { params }: RouteParams) {
  const { sessionId } = params;

  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId is required' }, { status: 400 });
  }

  let body: z.infer<typeof bodySchema>;
  try {
    const json = await request.json();
    body = bodySchema.parse(json);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON payload';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const env = validateEnv();
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
    },
  });

  const repository = createSupabaseCompetitorRepository({ supabase });
  const storage = createSupabaseStorageAdapter({ supabase, bucket: env.UPLOAD_SIGNING_BUCKET });
  const sessionUpdater = createSupabaseSessionUpdater({ supabase });

  try {
    const stats = await processUploadSession({
      sessionId,
      storagePath: body.storagePath,
      storage,
      repository,
      sessionUpdater,
      logger: console,
    });

    return NextResponse.json({ status: 'processed', stats });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
