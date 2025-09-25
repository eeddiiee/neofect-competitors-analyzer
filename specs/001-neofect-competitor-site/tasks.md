# Phase 2 작업 분해

> 원칙: 테스트 우선(TDD), 보안 준수, 관리자/분석가 역할 분리. [P] 표시는 병렬 진행 가능 작업.

## A. 프로젝트 기반 설정
1. 테스트 러너/린트 파이프라인 점검: Vitest 설정, Testing Library, MSW 목 구조 정의 후 샘플 실패 테스트 작성.  
2. Supabase 로컬 환경 자동화 스크립트 작성(`supabase/config`), `.env.example` 업데이트 및 비밀 키 검증 테스트 추가.

## B. 데이터 계층
3. (테스트) Supabase 마이그레이션 스냅샷 테스트 작성: 주요 테이블/컬럼 존재 여부, FK 제약 확인.  
4. Supabase SQL 마이그레이션 구현(Competitor~CommunityMention 테이블, 인덱스, 정책).  
5. (테스트) Postgres 함수/뷰에 대한 유닛 테스트 작성(`pgTAP` 또는 Supabase Test API).  
6. Supabase RPC/뷰 구현(가격 최신 스냅샷, KPI 요약, 커뮤니티 필터링 등).

## C. 공통 라이브러리 & 스키마
7. (테스트) CSV/MD 파서 Zod 스키마 검증 테스트 작성(유효/오류 케이스).  
8. 업로드 파서 & 정규화 모듈 구현(papaparse, remark, gray-matter) + Supabase 삽입 어댑터.  
9. (테스트) TCO 계산 유닛 테스트 작성(5년 합산, 할인율 옵션 등).  
10. TCO 계산 및 가격 포맷터 유틸 구현.

## D. 업로드 백엔드 (관리자 권한)
11. (테스트) `/api/upload-sessions` 라우트 통합 테스트: 역할 검증, 입력 검증 실패 케이스.  
12. 업로드 세션 생성 라우트 구현(Supabase Storage 서명 URL 발급).  
13. (테스트) `/api/upload-sessions/{id}/complete` 라우트: 파서 큐 트리거, 오류 응답 테스트.  
14. 업로드 완료 라우트 구현 + Supabase Edge Function 호출 및 큐 메시지 게시.

## E. ETL & 배치
15. Supabase Edge Function 또는 Next.js 서버 액션으로 파싱 워커 구현(UploadSession → 테이블 UPSERT).  
16. (테스트) 파싱 워커 통합 테스트: 샘플 CSV/MD → DB 반영 및 오류 처리.  
17. 커뮤니티 인용 `bulk` ETL 모듈 작성(중복 방지, 감성 점수 계산).  
18. (테스트) 커뮤니티 ETL 모듈 단위 테스트 + API 응답 207 검증.

## F. 제품/규제/가격 API (분석가 권한)
19. (테스트) `/api/products` 및 `/api/products/{id}` 라우트: 페이징, 필터, 404 케이스.  
20. 제품/규제/가격/임상 조회 라우트 구현 및 Supabase RPC 통합.  
21. (테스트) `/api/products/{id}/community-mentions` 필터링, 감성 범위 검증.  
22. 커뮤니티 조회 라우트 구현 + 캐시 전략 적용(Upstash Redis).

## G. 챗봇 & 레포트
23. (테스트) 챗봇 세션 생성 서비스: 권한, 프롬프트 구성, RAG 컨텍스트 유효성 검증.  
24. 챗봇 라우트 구현(OpenAI GPT-4o 스트리밍, citedSources 생성).  
25. (테스트) 레포트 생성 큐 핸들러: Markdown 템플릿 채움, 외부 문서 포함 여부 검사.  
26. 레포트 생성 라우트/워커 구현(PDF 변환 옵션 포함).

## H. 프런트엔드 UI
27. (테스트) 컴포넌트 스냅샷 및 접근성 테스트(UploadForm, CommunityTable 등).  
28. 관리자 업로드 대시보드 페이지 구현(shadcn ui + MCP).  
29. 분석가용 챗/레포트 workspace UI 구현(Stream responses, Markdown preview).  
30. KPI 대시보드 페이지 구현(Supabase RPC + 그래프 라이브러리).

## I. 모니터링 & DevOps
31. 로그/모니터링 설정(Axiom/Vercel Observability) 및 알림 규칙 정의.  
32. CI 파이프라인 작성(GitHub Actions): lint, test, db diff, e2e 병렬 실행.

## J. 문서화 & 런북
33. README 갱신(환경 변수, Quickstart 링크, API 문서).  
34. 업로드 오류 대응, LLM 실패 대응을 포함한 운영 런북 작성.
