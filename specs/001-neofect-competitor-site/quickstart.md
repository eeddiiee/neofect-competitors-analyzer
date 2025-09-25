# Quickstart: 네오펙트 경쟁제품 분석 웹앱

이 문서는 Next.js + Supabase 기반 경쟁제품 분석 플랫폼을 빠르게 실행하고 검증하는 절차를 제공합니다.

## 1. 사전 준비
- Node.js 20.x, pnpm 8.x 이상
- Supabase 프로젝트 또는 로컬 Supabase CLI (`brew install supabase/tap/supabase`)
- OpenAI API 키(GPT-4o), Supabase 서비스 롤 키
- env 템플릿: `cp .env.example .env.local`

`.env.local` 주요 항목
```
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXTAUTH_SECRET=...
OPENAI_API_KEY=...
UPLOAD_SIGNING_BUCKET=competitor-files
COMMUNITY_WEBHOOK_TOKEN=...
```

## 2. 의존성 설치
```
pnpm install
supabase link --project-ref <your-project-ref>
supabase db push
```
`supabase db push`는 `sql/` 마이그레이션을 적용해 데이터 모델(Competitor, Product 등)을 생성합니다.

## 3. 로컬 개발 서버 실행
```
pnpm dev
```
- 기본 포트: `http://localhost:3000`
- 관리자/분석가 역할은 Supabase Auth에서 그룹(`role=admin`/`role=analyst`)으로 관리합니다.

## 4. 샘플 데이터 업로드
1. 관리자 계정으로 로그인 후 `Bearer <JWT>` 토큰을 확보합니다.
2. 업로드 세션 생성
```
curl -X POST http://localhost:3000/api/upload-sessions \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "originalFilename": "sample-competitors.csv",
    "fileSizeBytes": 20480,
    "sourceType": "csv"
  }'
```
3. 응답의 `uploadUrl`에 CSV 파일 업로드(HTTP PUT).
4. 완료 트리거
```
curl -X POST http://localhost:3000/api/upload-sessions/<SESSION_ID>/complete \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "storagePath": "competitor-files/sample-competitors.csv"
  }'
```
5. Supabase Function이 파싱을 수행하고 `Product`, `RegulatoryProfile`, `PricingSnapshot` 등이 업데이트됩니다.

## 5. 챗봇 시나리오 검증
```
curl -X POST http://localhost:3000/api/chat/sessions \
  -H "Authorization: Bearer <ANALYST_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "GripAble과 Neofect Smart Glove TCO 비교 요약해줘",
    "productId": "<UUID>",
    "includeExternalDocs": true
  }'
```
응답 `answer`는 Markdown이며, `citedSources`에 Regulartory/Community 문서 링크가 포함됩니다.

## 6. 레포트 생성 플로우
```
curl -X POST http://localhost:3000/api/reports \
  -H "Authorization: Bearer <ANALYST_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "reportType": "roi-comparison",
    "primaryProductId": "<SMART_GLOVE_UUID>",
    "comparisonProductIds": ["<COMP_UUID>"]
  }'
```
큐에 등록되면 `/api/reports/<ID>` GET으로 상태와 Markdown/PDF 링크를 확인합니다.

## 7. 커뮤니티 인용 데이터 적재
```
curl -X POST http://localhost:3000/api/community-mentions/bulk \
  -H "Authorization: Bearer <ADMIN_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "externalPostId": "t3_abc123",
        "platform": "reddit",
        "communityName": "r/rehabtech",
        "quoteExcerpt": "GripAble은 ROI가 높다",
        "permalinkUrl": "https://reddit.com/...",
        "topicTags": ["ROI", "usability"],
        "sentimentScore": 0.6
      }
    ]
  }'
```
성공 시 `status`가 `created`/`updated`로 반환됩니다.

## 8. 테스트 및 품질 점검
```
pnpm lint
pnpm test            # Vitest 단위 테스트
pnpm test:e2e        # Playwright (선택)
```
- 커버리지 80% 미만 시 CI 실패
- `pnpm generate`로 Zod DTO 및 OpenAPI 클라이언트를 재생성한 후 테스트 실행

## 9. 배포 체크리스트 (Vercel)
- `vercel env pull`로 환경 변수 동기화
- `pnpm build` 통과 확인
- Supabase Edge Function/Storage 버킷 권한 `authenticated`로 제한
- OpenAI 키는 Vercel Secret에 저장 (`vercel secrets add OPENAI_API_KEY ...`)
- 커뮤니티 수집 웹훅은 Vercel Cron 또는 외부 워커에 배치

## 10. 트러블슈팅 팁
- CSV 파싱 오류는 `/api/upload-sessions/<ID>` 응답 `errors` 항목 확인
- LLM 응답 지연이 2초 초과 시 Upstash Redis 캐시 확보 여부 확인
- 커뮤니티 데이터 수집 시 토큰 만료 오류가 발생하면 `COMMUNITY_WEBHOOK_TOKEN`을 갱신하고 재시도

이 Quickstart를 따라 실행하면 Phase 1 산출물(스키마, API 계약)을 기반으로 한 기본 환경을 기동하고 주요 기능을 검증할 수 있습니다.
