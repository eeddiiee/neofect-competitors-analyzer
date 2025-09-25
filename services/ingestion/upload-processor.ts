import { ingestCompetitorCsv } from './upload-service';
import type { CompetitorRepository, IngestLogger } from './upload-service';

export type StorageAdapter = {
  downloadText(path: string): Promise<string>;
};

export type SessionUpdater = {
  markProcessing(sessionId: string): Promise<void>;
  markSuccess(sessionId: string, stats: UploadStats): Promise<void>;
  markFailure(sessionId: string, reason: string): Promise<void>;
};

export type UploadStats = {
  competitors: number;
  products: number;
  regulatoryProfiles: number;
  pricingSnapshots: number;
};

export type ProcessUploadSessionOptions = {
  sessionId: string;
  storagePath: string;
  storage: StorageAdapter;
  repository: CompetitorRepository;
  sessionUpdater: SessionUpdater;
  logger?: IngestLogger;
};

export async function processUploadSession({
  sessionId,
  storagePath,
  storage,
  repository,
  sessionUpdater,
  logger,
}: ProcessUploadSessionOptions) {
  const log = createLogger(logger);
  await sessionUpdater.markProcessing(sessionId);

  try {
    const csv = await storage
      .downloadText(storagePath)
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`storage download 실패: ${message}`);
      });

    const payload = await ingestCompetitorCsv(csv, { repository, logger: log });

    const stats: UploadStats = {
      competitors: payload.competitors.length,
      products: payload.products.length,
      regulatoryProfiles: payload.regulatoryProfiles.length,
      pricingSnapshots: payload.pricingSnapshots.length,
    };

    await sessionUpdater.markSuccess(sessionId, stats);
    log.info('업로드 처리 성공', { sessionId, ...stats });

    return stats;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await sessionUpdater.markFailure(sessionId, message);
    log.error('업로드 처리 실패', { sessionId, message });
    throw new Error(`upload ingest 오류: ${message}`);
  }
}

function createLogger(logger?: IngestLogger): Required<IngestLogger> {
  return {
    info: logger?.info ?? (() => {}),
    error: logger?.error ?? (() => {}),
  };
}
