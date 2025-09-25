# 구현 계획: 네오펙트 경쟁제품 데이터 정리 웹사이트

**브랜치**: `001-neofect-competitor-site` | **작성일**: 2024-05-24 | **기획 문서**: `specs/001-neofect-competitor-site/spec.md`
**입력 출처**: `/specs/001-neofect-competitor-site/spec.md`

## 실행 흐름 (/plan 명령 범위)
```
1. 입력 경로에서 기능 명세를 불러온다.
   → 없으면 "No feature spec at {path}" 오류로 중단한다.
2. 기술 맥락을 채우며 명확하지 않은 항목(NEEDS CLARIFICATION)을 표시한다.
   → 프로젝트 타입에 따라 구조 결정을 갱신한다.
3. 헌법 점검 섹션을 채워 현재 설계가 조직 헌법 원칙을 충족하는지 평가한다.
4. 헌법 점검 결과를 검토하고 진행 상황을 업데이트한다.
5. Phase 0을 수행해 `research.md`를 생성한다.
   → 미해결 NEEDS CLARIFICATION이 있으면 "Resolve unknowns" 오류로 중단한다.
6. Phase 1을 수행해 `data-model.md`, `contracts/`, `quickstart.md` 등을 작성한다.
7. 헌법 점검을 다시 수행하고 위반 사항이 있으면 설계를 조정한다.
8. Phase 2에서는 작업 분해 접근법을 정의하고 결과를 `tasks.md`에 기록한다.
9. /tasks 명령 호출 준비 상태에서 종료한다.
```

## 개요
네오펙트 주요 제품(스마트 글러브, 스마트 보드)의 경쟁 제품 정보를 체계화하기 위한 Next.js 기반 웹앱을 구현한다. 사용자는 텍스트 및 CSV/MD 파일을 업로드해 표준화된 스키마에 맞춰 데이터를 저장하고, 출력 영역에서는 챗봇 UI를 통해 질의응답과 Markdown 형식 레포트를 생성한다. Shadcn MCP 컴포넌트를 활용해 관리자와 분석 담당자가 빠르게 경쟁사 정보를 비교할 수 있도록 한다.

## 기술 맥락
**언어/버전**: TypeScript (Node.js 20)  
**주요 의존성**: Next.js 14, shadcn/ui (MCP), TanStack Query (예정), Zod  
**스토리지**: Supabase Postgres + Storage  
**테스트 도구**: Vitest, Testing Library, Playwright (예정)  
**타깃 플랫폼**: Vercel 배포 + 내부 분석 팀용 웹 브라우저  
**프로젝트 타입**: Web (프런트엔드 + 백엔드 | Next.js 풀스택)  
**성능 목표**: 5MB 업로드 파일 3초 이내 파싱, 질문 응답 지연 2초 이하  
**제약 조건**: 의료 데이터 비저장, 사용자 인증(NextAuth.js + Supabase Auth), 오프라인 모드 불필요  
**규모/범위**: 동시 편집자 10명, 경쟁사 50개, 제품 속성 30개 수준

## 헌법 점검
- 조직 헌법 문서가 비어 있으므로 원칙 정의 필요.  
- TDD 및 테스트 우선 원칙을 적용하도록 계획에 명시.  
- 라이브러리/컴포넌트 재사용을 강조하여 복잡성 폭발 방지.

## 프로젝트 구조
### 문서 디렉터리
```
specs/001-neofect-competitor-site/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### 소스 디렉터리 제안
```
appp/
├── (route 그룹)
│   ├── upload/                # 업로드 폼 + 진행 상태
│   ├── chat/                  # 챗봇 인터페이스
│   └── reports/               # 레포트 생성 UI
├── layout.tsx
└── page.tsx (개요)

components/
├── ui/                        # shadcn MCP 컴포넌트 래퍼
├── upload/                    # 업로드 파이프라인 컴포넌트
└── chat/                      # 챗 UI 구성요소

lib/
├── schemas/                   # Zod 스키마 + CSV 매퍼
├── services/                  # 벡엔드 호출 및 어댑터
└── utils/                     # 공용 유틸리티

services/
├── ingestion/                 # 파일 파싱 API 라우트
└── reporting/                 # 레포트/챗봇 API 라우트

tests/
├── unit/
├── integration/
└── mocks/
```

**선택된 구조**: Next.js 14 App Router 기반 단일 모노레포 구조 유지

## Phase 0: 아웃라인 & 리서치
1. 스토리지 선택, 인증 전략, 챗봇 LLM 연동 방식 등 미확정 항목을 조사한다.  
2. CSV/MD 파싱 라이브러리, 업로드 제한, 데이터 표준화 사례를 조사한다.  
3. 결과를 `research.md`에 의사결정/근거/대안 형식으로 정리한다.

## Phase 1: 설계 & 계약
1. 스키마 정의: 제품, 제조사, 기능, 규제 상태 등 엔티티와 관계를 `data-model.md`에 기술한다.  
2. API 계약: 업로드/검증/챗봇 질의/레포트 생성 엔드포인트를 OpenAPI 기반으로 `/contracts/`에 정리한다.  
3. 테스트 시나리오: 업로드 성공/검증 실패/챗봇 응답 시간을 통합 테스트 시나리오로 분해한다.  
4. `quickstart.md`에 로컬 실행, 테스트, 샘플 업로드 절차를 기록한다.  
5. `update-agent-context.sh codex`를 실행해 에이전트 가이드를 최신화한다.

## Phase 2: 작업 계획 수립 접근
- Phase 1 산출물에서 엔드포인트별 계약 테스트, 스키마별 모델 구현, UI 단계별 컴포넌트를 작업으로 나눈다.  
- 우선순위: 스키마/계약 → 업로드 백엔드 → UI 업로드 → 챗봇 → 레포트. 병렬 가능한 테스트/타입 작업은 [P]로 표시한다.  
- 예상 산출물: 약 25개의 순차 작업을 `tasks.md`로 생성 ( /tasks 명령 사용 ).

## Phase 3: 구현 실행
- `/tasks.md` 우선순위를 기준으로 기능별 브랜치를 생성하고 테스트 우선으로 개발한다.
- 우선 순위: 업로드 백엔드 → ETL 워커 → 데이터 조회 API → 챗봇 → 레포트 UI/생성.
- 각 작업은 Vitest 단위 테스트와 MSW 기반 통합 테스트를 포함하며, 커버리지 80% 이상을 유지한다.
- Supabase 마이그레이션은 `supabase/migrations`에 커밋하고 `tests/integration`에서 DB 스냅샷 검증을 수행한다.
- UI 개발 시 Shadcn 컴포넌트 래퍼를 `components/`에 두고 Storybook/Stories 갱신을 병행한다.

## Phase 4: 통합 및 QA
- Next.js API 라우트, Supabase Edge Function, 워커 큐를 연결한 종단 간 시나리오 테스트를 Playwright로 작성한다.
- 성능 벤치마크: 5MB 파일 업로드 3초 내 파싱, 챗봇 응답 2초 이하를 재현하고 개선 필요 시 튜닝한다.
- 보안/감사 점검: RLS 정책, 업로드 로그, LLM PII 마스킹을 검증하고 모니터링 대시보드를 설정한다.
- QA 결과를 공유 문서로 정리하고 주요 리스크·버그를 Phase 3 피드백 루프로 환류한다.

## Phase 5: 배포 준비
- Vercel 환경 변수, Supabase 키, Upstash/ClamAV 설정을 `README`와 운영 Runbook에 정리한다.
- `pnpm build`, `pnpm lint`, `pnpm test` 파이프라인을 CI에 연결하고 배포 전 마지막 리그레션 테스트를 수행한다.
- 배포 체크리스트: 롤백 전략, 관제 알림, 데이터 백업 시나리오 검증 후 스테이징 → 프로덕션 순으로 배포한다.
- 배포 후 초기 48시간 동안 업로드 처리율, 챗봇 오류율, 레포트 생성 지연을 모니터링하고 회고 미팅을 예약한다.

## 복잡도 추적
현재 헌법 위반 없음. 복잡한 아키텍처 도입 시 아래 표를 사용해 정당화한다.

| 위반 항목 | 필요 이유 | 단순 대안이 부족한 이유 |
|-----------|-----------|--------------------------|

## 진행 상황 체크리스트
- [x] Phase 0: 리서치 완료  
- [x] Phase 1: 설계 완료  
- [x] Phase 2: 작업 계획 수립 (접근법 정의 및 우선순위 확정)  
- [ ] Phase 3+: 후속 실행
