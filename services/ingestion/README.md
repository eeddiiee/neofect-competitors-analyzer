# 업로드 인게스트 서비스 개요

이 디렉터리는 CSV/Markdown 업로드 파이프라인의 파싱 → 정규화 → 저장소 호출 단계 구현을 다룹니다.

## 핵심 모듈
- `competitor-normalizer.ts`: `buildCompetitorUploadPayload(csv)` 함수로 파서(`lib/schemas/upload-parser`) 결과를 경쟁사/제품/규제/가격 엔티티 묶음으로 정규화합니다.
- `supabase-repository.ts`: `createSupabaseCompetitorRepository({ supabase })`가 Supabase 클라이언트와 스키마 컬럼 매핑을 담당합니다.
- `createSupabaseCompetitorRepository`는 `company_name`을 기준으로 경쟁사를 upsert한 뒤 `select ... in` 쿼리로 UUID를 조회하여 `products.competitor_id`에 매핑합니다.
- `upload-service.ts`: `ingestCompetitorCsv(csv, { repository, logger })` 함수가 정규화 결과를 주입된 저장소 인터페이스에 순차적으로 전달하며, 로거를 통해 이벤트와 오류를 기록합니다.
- `supabase-adapters.ts`: Storage 다운로드와 `upload_sessions` 상태 업데이트를 담당하며, `processed_*` 통계 컬럼을 업데이트합니다.

## 의존성 주입 규약
```ts
import { createClient } from '@supabase/supabase-js';
import { createSupabaseCompetitorRepository, ingestCompetitorCsv } from '@/services/ingestion';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const repository = createSupabaseCompetitorRepository({ supabase });

await ingestCompetitorCsv(csvString, {
  repository,
  logger: console,
});
```

> 추후 큐 기반 워커와 연결될 경우 `logger` 대신 관측 플랫폼(Axiom 등)과 알림용 큐 프로듀서를 추가로 주입하면 됩니다.
