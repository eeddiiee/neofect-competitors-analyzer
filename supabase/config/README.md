# Supabase Local Setup

이 디렉터리는 Supabase CLI 기반 로컬 개발 환경 구성을 위한 설정 파일을 보관합니다.

## 초기화 절차
1. Supabase CLI가 설치되어 있지 않다면 `brew install supabase/tap/supabase`로 설치합니다.
2. 루트 디렉터리에서 아래 명령어로 프로젝트를 초기화합니다.
   ```bash
   supabase init
   ```
3. `supabase/config/.env.sample`을 `.env`로 복사하고 Supabase 서비스 롤 키와 데이터베이스 비밀번호를 설정합니다.
4. `supabase start`로 로컬 컨테이너를 실행합니다.
5. 마이그레이션은 `supabase/migrations` 디렉터리에서 관리하며, `pnpm supabase:push` 스크립트로 자동화할 예정입니다.

> Phase 3 초반에는 스키마 초안과 기본 연결 점검 스크립트를 이 폴더에 추가합니다.
