# thanksletter-web

서비스 웹과 관리자 앱을 위한 pnpm·Turborepo 모노레포입니다.

| 위치             | 역할                                                      |
| ---------------- | --------------------------------------------------------- |
| `apps/web`       | Next.js App Router 및 TypeScript 서비스 웹                |
| `apps/admin`     | Vite, React, TanStack Router 및 TypeScript 관리자 앱      |
| `packages/ui`    | 두 앱에서 쓰는 토큰, UI 컴포넌트 및 Radix 래퍼            |
| `packages/api`   | ky 기반 HTTP 클라이언트, OpenAPI 타입, QueryClient 기본값 |
| `packages/utils` | 공통 TypeScript 유틸리티                                  |

- 기술 선택과 그 이유: [docs/decisions.md](docs/decisions.md)
- 폴더 구조(FSD)와 레이어 규칙: [docs/architecture.md](docs/architecture.md)
- 컴포넌트·API·폼·라우트 추가 방법: [docs/guide.md](docs/guide.md)

## 로컬 실행

Node.js 24 이상과 pnpm 12.23.0이 필요합니다. `pnpm install`을 실행하면 커밋 전 검사 훅도 함께 설치됩니다.

```sh
pnpm install
pnpm dev
```

서비스 웹은 [localhost:3000](http://localhost:3000), 관리자 앱은 [localhost:3001](http://localhost:3001)에서 열립니다. 하나만 띄우려면 `pnpm dev:web` 또는 `pnpm dev:admin`을 사용합니다.

두 앱 모두 브라우저에서 같은 출처의 `/api/*`로 요청하고, 개발 서버가 이를 `thanksletter-server`로 전달합니다. 기본 주소는 `http://127.0.0.1:8080`입니다. 바꾸려면 실행할 때 환경 변수로 지정하거나, 각 앱 폴더에 `.env` 파일을 만들어 적습니다. `.env` 파일은 git에서 제외됩니다.

| 앱    | 변수                         | 용도                                            |
| ----- | ---------------------------- | ----------------------------------------------- |
| web   | `THANKSLETTER_API_URL`       | `/api` 프록시 대상, 서버 컴포넌트의 API 주소    |
| admin | `THANKSLETTER_ADMIN_API_URL` | Vite 개발 서버의 `/api` 프록시 대상             |
| admin | `VITE_THANKSLETTER_API_URL`  | 비워 두면 같은 출처, 값이 있으면 그 주소로 호출 |

## 명령어

| 명령                | 내용                                                        |
| ------------------- | ----------------------------------------------------------- |
| `pnpm check`        | 포맷, lint, 타입, 테스트를 한 번에 검사 (PR 전에 실행)      |
| `pnpm lint`         | ESLint와 Stylelint                                          |
| `pnpm lint:fix`     | 자동으로 고칠 수 있는 lint 오류 수정                        |
| `pnpm format`       | Prettier로 전체 정리                                        |
| `pnpm typecheck`    | 모든 패키지 타입 검사                                       |
| `pnpm test`         | 모든 패키지 Vitest 실행                                     |
| `pnpm build`        | web, admin 빌드                                             |
| `pnpm api:generate` | 서버 OpenAPI 스펙으로 `packages/api/src/schema.gen.ts` 생성 |

커밋할 때는 바뀐 파일에만 ESLint, Stylelint, Prettier가 실행됩니다. PR과 `dev`, `main` 푸시에는 GitHub Actions가 포맷, lint, 타입, 테스트, 빌드를 검사하고, 실패하면 Slack으로 알립니다.
