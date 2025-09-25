import type { UploadPayload } from './competitor-normalizer';
import { buildCompetitorUploadPayload } from './competitor-normalizer';

export type CompetitorRepository = {
  upsertCompetitors(data: UploadPayload['competitors']): Promise<void>;
  upsertProducts(data: UploadPayload['products']): Promise<void>;
  insertRegulatoryProfiles(data: UploadPayload['regulatoryProfiles']): Promise<void>;
  insertPricingSnapshots(data: UploadPayload['pricingSnapshots']): Promise<void>;
};

export type IngestLogger = {
  info?: (message: string, meta?: Record<string, unknown>) => void;
  error?: (message: string, meta?: Record<string, unknown>) => void;
};

export type IngestOptions = {
  repository: CompetitorRepository;
  logger?: IngestLogger;
};

export async function ingestCompetitorCsv(
  csv: string,
  { repository, logger }: IngestOptions,
) {
  const payload = buildCompetitorUploadPayload(csv);
  const log = createLogger(logger);

  log.info('CSV 파싱 완료', { records: payload.products.length });

  await persistWithHandling(() => repository.upsertCompetitors(payload.competitors), {
    context: 'competitor 저장 중 오류',
    logger: log,
  });
  log.info('competitors upsert 완료', { count: payload.competitors.length });

  await persistWithHandling(() => repository.upsertProducts(payload.products), {
    context: 'product 저장 중 오류',
    logger: log,
  });
  log.info('products upsert 완료', { count: payload.products.length });

  await persistWithHandling(
    () => repository.insertRegulatoryProfiles(payload.regulatoryProfiles),
    { context: 'regulatory 저장 중 오류', logger: log },
  );
  log.info('regulatory insert 완료', { count: payload.regulatoryProfiles.length });

  await persistWithHandling(
    () => repository.insertPricingSnapshots(payload.pricingSnapshots),
    { context: 'pricing 저장 중 오류', logger: log },
  );
  log.info('pricing insert 완료', { count: payload.pricingSnapshots.length });

  return payload;
}

type PersistOptions = {
  context: string;
  logger: Required<IngestLogger>;
};

async function persistWithHandling(
  action: () => Promise<unknown>,
  { context, logger }: PersistOptions,
) {
  try {
    await action();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(context, { message });
    throw new Error(`${context}: ${message}`);
  }
}

function createLogger(logger?: IngestLogger): Required<IngestLogger> {
  return {
    info: logger?.info ?? (() => {}),
    error: logger?.error ?? (() => {}),
  };
}
