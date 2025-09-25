# Repository Guidelines

## 기본 동작 방식
생각하는 과정, 결과 모든 UI를 한글로 출력하세요.

## 프로젝트 구조 및 모듈 구성
프로덕션 Next.js 코드는 `app/` 아래에서 라우트와 페이지를 분리하며, 기능별 디렉터리를 사용합니다. 공용 UI 컴포넌트는 `components/`, 도메인 로직은 `lib/`, 외부 연동 로직은 `services/`에 두세요. 경쟁사 데이터 스키마와 파서는 `schemas/`에 모아 업로드 파이프라인과 챗봇이 동일한 계약을 참조하도록 합니다. 기획 산출물은 `specs/`에 위치하며 현재 작업 중인 계획은 `specs/001-neofect-competitor-site/plan.md`입니다.

## 빌드·테스트·개발 명령
Node 20과 pnpm 8을 사용합니다. 최초 클론 후 `pnpm install`로 의존성을 설치하고 `pnpm dev`로 로컬 서버를 실행합니다. 배포용 번들은 `pnpm build`로 생성하고, 린팅은 `pnpm lint`로 수행합니다. 스키마와 타입 스냅샷이 필요할 때는 `pnpm generate`를 실행해 Zod·OpenAPI 산출물을 갱신하세요.

## 코딩 스타일 및 명명 규칙
모든 컴포넌트는 TypeScript 기반 함수형 React 패턴을 따릅니다. 상호작용이 없을 때는 서버 컴포넌트를 우선 적용하고, 클라이언트 경계는 필요한 최소 범위에만 지정합니다. 들여쓰기는 2칸이며 변수와 함수는 camelCase, 컴포넌트는 PascalCase, 라우트 세그먼트는 kebab-case를 사용합니다. `pnpm lint --fix`로 ESLint + Prettier 규칙을 자동 적용하고, Shadcn MCP 생성 파일은 `components/ui/`에 두되 직접 수정하지 말고 래퍼를 통해 확장합니다.

## 테스트 가이드라인
Unit 테스트는 구현 파일과 같은 폴더에 `*.test.ts`로 배치하고 Vitest와 Testing Library를 사용합니다. 네트워크 의존성은 `tests/mocks/`의 MSW 핸들러로 모킹합니다. UI 변경이 있을 때는 `stories/` 디렉터리의 스토리를 갱신해 시나리오 검증을 유지합니다. 신규 기능은 정상 흐름, 검증 실패, 오류 상태를 모두 포함해야 하며 라인 커버리지가 80% 이하로 떨어지면 빌드를 실패시켜야 합니다.

## 커밋 및 Pull Request 가이드
커밋 메시지는 `type(scope): summary` 형식을 따르며 예시는 `feat(upload): add csv parser`입니다. 관련 변경을 하나의 커밋으로 묶고 main 브랜치에 리베이스한 뒤 푸시하세요. Pull Request에는 변경 요약, 연결된 Linear 또는 GitHub 이슈, UI·API 변경의 경우 스크린샷 또는 터미널 로그, 그리고 lint·test 실행 확인 체크리스트를 포함합니다. 머지 전에는 반드시 다른 기여자의 리뷰를 요청합니다.

## 보안 및 설정 팁
임상 데이터를 저장소에 커밋하지 마세요. API 자격 증명과 민감한 스키마는 `.env.local`에서 불러오고, 필요한 키 목록만 `README.md`에 문서화합니다. OpenAI 및 스토리지 키는 분기마다 교체하며, 사용하지 않는 비밀은 Vercel에서 즉시 제거하세요.
