# 기술 결정 기록

프로젝트 세팅에서 정한 내용과 그 이유를 기록합니다. 결정을 바꾸면 이 문서도 함께 고치고, 바꾼 날짜와 이유를 해당 항목에 남깁니다.

작성: 2026-11-27

## 요약

| 영역           | 결정                                                                    |
| -------------- | ----------------------------------------------------------------------- |
| 레포 구성      | pnpm workspace + Turborepo 모노레포                                     |
| 폴더 구조      | FSD (shared → entities → features → widgets → pages(web은 views) → app) |
| 서비스 웹      | Next.js 16 App Router, TypeScript 6                                     |
| 관리자 앱      | React, Vite, TypeScript 6, TanStack Router                              |
| UI             | Radix 개별 패키지 + SCSS Modules + `tokens.css`                         |
| 서버 상태      | TanStack Query                                                          |
| HTTP           | ky                                                                      |
| API 타입       | openapi-typescript + openapi-fetch (ky를 전송 계층으로 사용)            |
| 스키마 검증    | zod                                                                     |
| 폼             | TanStack Form                                                           |
| 로딩·에러 격리 | Suspense + react-error-boundary (`AsyncBoundary`)                       |
| Lint·Format    | ESLint, Stylelint, Prettier, simple-git-hooks + lint-staged             |
| 테스트         | Vitest + Testing Library                                                |
| CI             | GitHub Actions `check.yml` + Slack 실패 알림                            |

## 레포 구성

- `apps/web`, `apps/admin`, `packages/ui`, `packages/api`, `packages/utils`로 나눕니다.
- 공통 패키지는 빌드하지 않고 TypeScript 소스를 그대로 export합니다. web은 `transpilePackages`, admin은 Vite가 직접 변환합니다.
- **이유**: 두 앱이 토큰, 컴포넌트, API 클라이언트를 같이 쓰므로 한 레포에서 바꾸고 함께 검사하는 편이 단순합니다.

## TypeScript 6

변경: 2026-12-03

- TypeScript는 6.0을 씁니다.
- **이유**: 7.0이 나왔지만 typescript-eslint가 아직 6.0까지만 지원해서, lint가 동작하는 가장 높은 버전을 씁니다. typescript-eslint가 7을 지원하면 다시 올립니다.

## UI: Radix + SCSS Modules + 토큰

- 컴포넌트는 `packages/ui`에서 Radix를 감싸서 만들고, 앱은 `@thanksletter/ui`만 import합니다. 앱에서 `@radix-ui/*`를 직접 import하지 않습니다.
- **Radix는 통합 패키지(`radix-ui`)를 쓰지 않고, 필요할 때 `@radix-ui/react-*` 개별 패키지를 `packages/ui`에 설치합니다.** 실제로 쓰는 컴포넌트만 의존성에 남아서 `package.json`만 봐도 무엇을 쓰는지 알 수 있습니다. 설치 방법은 [guide.md](guide.md#radix-컴포넌트-추가)에 있습니다.
- 스타일은 SCSS Modules(`*.module.scss`)로 작성합니다. Tailwind나 CSS-in-JS는 쓰지 않습니다.
- 변경: 2026-12-03. 처음에는 CSS Modules로 정했지만, 디자인 레포 화면을 옮기면서 중첩, 믹스인, 반응형 구간을 한곳에서 다루기 위해 SCSS Modules로 바꿨습니다. 색과 크기 값은 그대로 `tokens.css`의 CSS 변수를 씁니다.
- 색, 그림자, 스크림 같은 값은 `packages/ui/src/tokens.css`에만 정의합니다. 그 밖의 SCSS에서 hex, 색 이름(`white`), `rgb()` 같은 색 함수를 쓰면 Stylelint가 막습니다.
- **이유**: 디자인 레포(`thanksletter-design`)의 토큰을 기준으로 값을 한곳에서 관리하기 위해서입니다.

### 이미지

추가: 2026-12-03

- 디자인 레포에서 가져온 이미지(SVG, 크기를 정해 둔 JPG·PNG)는 `public/`에 두고 `<img>`로 씁니다. web에서는 `@next/next/no-img-element` 규칙을 끕니다.
- **이유**: 디자인 레포의 이미지는 이미 크기와 형식이 정해진 정적 파일이라 `next/image`의 최적화가 필요 없고, 원본 마크업과 같은 결과를 유지하기 쉽습니다.

### CSS 이름 규칙

| 대상                        | 규칙                        | 예                   |
| --------------------------- | --------------------------- | -------------------- |
| `*.module.scss` 클래스      | camelCase                   | `.sheetActions`      |
| 일반 CSS 클래스             | kebab-case                  | `.site-header`       |
| CSS 변수, keyframes         | kebab-case                  | `--ink-2`, `fade-in` |
| `*.module.scss` 요소 선택자 | 사용하지 않음 (클래스를 씀) |                      |

- **이유**: 디자인 레포는 kebab-case를 쓰지만, CSS Module은 TS에서 `styles.sheetActions`로 접근하므로 camelCase가 자연스럽습니다. `styles['sheet-actions']`는 쓰기 불편하고 오타를 잡기 어렵습니다.

## 폴더 구조: FSD (Feature-Sliced Design)

추가: 2026-11-27

- web과 admin의 `src`를 `shared` → `entities` → `features` → `widgets` → `pages` → `app` 레이어로 나눕니다. 위 레이어는 아래 레이어만 import할 수 있습니다. `processes` 레이어는 쓰지 않습니다.
- `widgets`는 2026-12-04에 추가했습니다. 헤더, 푸터, 앱 틀처럼 여러 화면이 함께 쓰면서 로그인 세션 같은 업무 로직을 가진 블록을 둡니다. 원본 디자인은 헤더가 `.app` 안에 있고 받은 편지 페이지에는 헤더가 없어서, 헤더를 `app` 레이어의 루트 레이아웃으로 올릴 수 없기 때문입니다.
- 같은 레이어의 다른 slice는 import하지 않고, slice는 `index.ts`(공개 API)로만 import합니다.
- 이 규칙은 `eslint-plugin-boundaries`로 강제합니다. lint에 직접 규칙을 만들지 않는다는 원칙의 유일한 예외입니다.
- 레이어가 생기기 전에는 빈 폴더를 미리 만들지 않습니다. 처음 코드가 생길 때 만듭니다.
- web은 Next 라우트 파일을 루트 `app/`에 두고, 화면은 `src/views`에서 가져옵니다. FSD `pages` 레이어 이름을 web에서만 `views`로 씁니다. `src/pages`가 있으면 Next가 Pages Router 폴더로 인식하기 때문입니다. admin은 `pages`를 그대로 씁니다.
- 자세한 규칙과 예시는 [architecture.md](architecture.md)에 있습니다.
- **이유**: 기능이 늘어나도 코드 위치가 정해져 있고, 아래 레이어가 위 레이어를 모르기 때문에 수정 영향 범위가 아래에서 위로만 퍼집니다.

## 서버 상태: TanStack Query

- web은 `src/app/providers/query-provider.tsx`, admin은 `src/app/main.tsx`에서 `QueryClientProvider`를 연결합니다. 개발 모드에서는 Query Devtools가 왼쪽 아래에 보입니다.
- 기본값은 `packages/api`의 `createQueryClient()`에 모읍니다.
  - `staleTime` 60초
  - 4xx 응답은 재시도하지 않고, 5xx와 네트워크 오류는 최대 2번 재시도
  - mutation은 재시도하지 않음
- `@tanstack/eslint-plugin-query`로 queryKey 누락 같은 실수를 잡습니다.
- queryKey는 entity마다 `{entity}Keys` 팩토리로 정의하고, queryOptions 옆에 둡니다. 직접 쓴 배열 대신 팩토리를 써서 무효화 범위를 한곳에서 관리합니다.

## HTTP: ky

- `createHttp()`로 만든 ky 인스턴스를 씁니다. timeout은 15초, ky 자체 재시도는 끕니다. 재시도는 TanStack Query 한곳에서만 하기 위해서입니다.
- 2xx가 아닌 응답은 `HTTPError`로 throw합니다. `error.data`에 응답 본문이 들어 있습니다.
- 앱에서 `ky`를 직접 import하지 않고 각 앱의 `src/shared/api`에 있는 인스턴스를 씁니다.
- **이유**: fetch보다 timeout, 에러 처리, hook(공통 헤더, 로깅)이 간단하고, `.json(zodSchema)`로 응답을 바로 검증할 수 있습니다.

## API 타입: openapi-typescript + openapi-fetch

- 서버 OpenAPI 스펙에서 `pnpm api:generate`로 `packages/api/src/schema.gen.ts`를 만들고, openapi-fetch 클라이언트(`apiClient.GET('/api/...')`)가 경로, 파라미터, 응답 타입을 검사합니다.
- openapi-fetch의 `fetch`로 ky를 넘깁니다. 그래서 timeout, hook, `HTTPError` 동작은 ky와 같고, 성공 응답만 `data`로 돌아옵니다. Query에서는 `unwrap()`으로 `data`를 꺼냅니다.
- 서버 스펙이 준비되기 전에는 `schema.gen.ts`가 빈 placeholder입니다. 그동안은 ky 인스턴스와 zod 스키마로 호출합니다.
- **전제**: `thanksletter-server`가 `/v3/api-docs`로 스펙을 노출해야 합니다 (예: springdoc). 주소가 다르면 `THANKSLETTER_OPENAPI_URL`로 바꿉니다.
- **이유**: 서버 DTO가 바뀌면 프런트 타입 오류로 바로 드러나서, 요청과 응답 타입을 손으로 맞출 필요가 없습니다.

## API 호출 경로

- 브라우저는 항상 같은 출처의 `/api/*`로 요청합니다.
  - web: `next.config.ts`의 `rewrites`가 `THANKSLETTER_API_URL`로 전달
  - admin: Vite 개발 서버의 `server.proxy`가 `THANKSLETTER_ADMIN_API_URL`로 전달
- 웹소켓 주소는 Next 서버를 거치지 않고 CloudFront가 API 서버로 바로 전달합니다. 동작 원리는 [websocket.md](websocket.md)에 있습니다.
- 서버 컴포넌트와 Route Handler는 `apps/web/src/shared/api/api-server.ts`(`server-only`)로 API 서버를 직접 호출합니다.
- 클라이언트 컴포넌트가 서버 렌더링될 때는 `src/shared/api/api-client.ts`도 `THANKSLETTER_API_URL`로 직접 호출합니다. 브라우저에서는 같은 출처를 씁니다.
- **이유**: 세션 쿠키가 first-party로 유지되고 CORS 설정이 필요 없습니다.

## 검증: zod

- 환경 변수(`apps/*/src/shared/config/env.ts`), 폼 스키마, 필요할 때 응답 검증에 씁니다.
- zod 4는 Standard Schema를 지원해서 TanStack Form의 `validators`와 ky의 `.json(schema)`에 그대로 넘길 수 있습니다.

## 폼: TanStack Form

- `@tanstack/react-form`을 web, admin 모두에 설치했습니다. zod 스키마를 `validators`에 바로 넘깁니다.
- **이유**: 필드 타입이 `defaultValues`에서 추론되고, TanStack Query·Router와 같은 계열이라 API 스타일이 비슷합니다. React Hook Form도 후보였지만 TanStack 쪽 사용 경험을 우선했습니다.

## 로딩·에러 격리: Suspense + react-error-boundary

추가: 2026-11-27

- 조회는 `useSuspenseQuery`를 기본으로 하고, 화면을 `AsyncBoundary`(`@thanksletter/ui/async-boundary`)로 나눠서 로딩과 에러를 영역별로 처리합니다.
- `AsyncBoundary`는 `QueryErrorResetBoundary`, `ErrorBoundary`(react-error-boundary), `Suspense`를 한 번에 감쌉니다. "다시 시도"를 누르면 경계 안의 실패한 쿼리를 다시 실행합니다.
- 기본 화면은 `ErrorFallback`, `LoadingFallback`입니다. 영역마다 `pendingFallback`, `errorFallback`으로 바꿀 수 있습니다.
- 화면 모양이 정해진 영역은 `pendingFallback`에 `Skeleton`, `SkeletonGroup`(`@thanksletter/ui`)으로 만든 스켈레톤을 둡니다. `SkeletonGroup`이 `role="status"`와 숨김 안내 문구를 제공하고, 움직임 줄이기 설정에서는 반짝임을 끕니다. 쪽지 쓰기 화면이 사용합니다(`apps/web/src/views/write/ui/write-skeleton/write-skeleton.tsx`).
- `shouldCatch`로 특정 에러(예: 401)는 안쪽 경계를 지나 바깥 경계에서 처리하게 할 수 있습니다.
- 페이지 단위는 각 프레임워크의 경계를 씁니다. web은 `app/error.tsx`, `global-error.tsx`, `loading.tsx`, `not-found.tsx`를 쓰고, admin은 라우터의 `defaultErrorComponent`, `defaultPendingComponent`, `defaultNotFoundComponent`를 씁니다. 두 앱 모두 다시 시도할 때 Query 에러 상태도 함께 초기화합니다.
- mutation 에러는 경계로 보내지 않고 `onError`에서 처리합니다. 저장에 실패했다고 화면 전체를 에러로 바꾸지 않기 위해서입니다.
- web은 첫 화면 데이터를 서버 컴포넌트에서 prefetch하고 `HydrationBoundary`로 넘깁니다. 같은 queryKey를 쓰도록 쿼리는 ky 인스턴스를 인자로 받는 `queryOptions` 함수로 정의합니다.
- **이유**: 로딩·에러 분기를 컴포넌트마다 `if (isLoading)`로 쓰지 않고 선언적으로 처리하면, 컴포넌트는 성공한 경우만 다루면 되고 실패 범위가 그 영역으로 제한됩니다.

## 관리자 라우팅: TanStack Router

- `apps/admin/src/app/routes`의 파일 구조가 곧 라우트입니다 (Vite 플러그인이 `routeTree.gen.ts`를 생성). 자동 코드 분할을 켰습니다.
- 라우터 context에 `queryClient`를 넣어 `loader`에서 `queryClient.ensureQueryData`를 쓸 수 있습니다.
- `routeTree.gen.ts`는 커밋합니다. CI의 타입 검사가 빌드 없이도 통과하도록 하기 위해서입니다. 직접 수정하지 않습니다.
- **이유**: 경로, params, search params가 타입으로 검사되고 Query와 연결이 자연스럽습니다. React Router도 후보였지만 타입 안전성과 사용성을 우선했습니다.

## Lint·Format

루트의 `eslint.config.js`, `stylelint.config.js`, `.prettierrc.json` 하나로 모든 패키지를 검사합니다.

- **ESLint**: `typescript-eslint`(타입 정보 사용), `react-hooks`, `@next/eslint-plugin-next`(web), `jsx-a11y`, `simple-import-sort`, TanStack Query·Router 플러그인, `eslint-plugin-boundaries`(FSD), `eslint-config-prettier`
- **Prettier**: `printWidth` 100(디자인 레포와 같음), 작은따옴표
- **Stylelint**: `stylelint-config-standard-scss` + `stylelint-config-css-modules`, 위의 토큰·이름 규칙
- **커밋 훅**: simple-git-hooks + lint-staged로 바뀐 파일만 검사합니다 (디자인 레포와 같은 방식).

### 디자인 레포에서 가져온 규칙

`eqeqeq`, `curly`(multi-line), `no-var`, `prefer-const`, `object-shorthand`, `selector-max-id`, hex·색 이름 금지, 요소 선택자 금지(Module), 미사용 disable 주석 오류

### 규칙은 문서로 지키고, lint에 직접 만들지 않음

수정: 2026-11-27

- lint 도구에 커스텀 규칙이나 import 제한 규칙을 직접 만들지 않습니다. 예외는 아래 FSD 레이어 규칙 하나입니다.
- 그래서 처음 세팅에 있던 아래 lint 규칙을 삭제했고, 같은 내용은 문서와 `CLAUDE.md`로 지킵니다.
  - 앱에서 `@radix-ui/*`, `ky`, `openapi-fetch` 직접 import 금지
  - default export 금지 (Next가 요구하는 파일 제외)
- 코드 주석도 lint 대신 `CLAUDE.md`의 주석 규칙으로 지킵니다.

### 가져오지 않은 규칙

- `local/no-comments`, `noInlineConfig`: 커스텀 lint 규칙이라 넣지 않았습니다. 주석을 쓰지 않는 규칙은 `CLAUDE.md`로 지킵니다.
- `id-length`: 콜백 인자 등에서 짧은 이름이 자연스러운 경우가 많아서 넣지 않았습니다.
- `classList`, `innerHTML`, `querySelector` 금지 등 DOM 규칙: 바닐라 JS로 DOM을 직접 다루는 디자인 레포용 규칙이라 React에는 맞지 않습니다.

## 테스트: Vitest

- 패키지마다 `vitest run`으로 실행하고, React 컴포넌트는 jsdom + Testing Library로 테스트합니다. `@testing-library/jest-dom` matcher를 씁니다.
- 테스트 파일은 대상 파일 옆에 `*.test.ts(x)`로 둡니다.
- E2E(Playwright 등)는 화면이 생기면 다시 검토합니다.

## CI

- `.github/workflows/check.yml`: PR과 `dev`, `main` 푸시에서 format, ESLint, Stylelint, typecheck, test, build를 검사합니다.
- 실패하면 `tools/ci/notify-check-failure.js`가 Slack으로 알립니다. 레포 secrets에 `DEV_DEPLOY_WEBHOOK`, `PROD_DEPLOY_WEBHOOK`이 있어야 합니다.

## 아직 넣지 않은 것

| 항목                              | 이유                                                              |
| --------------------------------- | ----------------------------------------------------------------- |
| 전역 클라이언트 상태 (Zustand 등) | 서버 상태는 Query가 맡고, 아직 전역으로 둘 클라이언트 상태가 없음 |
| MSW                               | 같은 분이 서버 API를 만들고 있어서 mock의 이득이 작음             |
| 날짜 라이브러리                   | 날짜 계산이 생길 때 결정                                          |
| 공통 Toast                        | 디자인이 정해지면 Radix Toast로 `packages/ui`에 추가              |

## 열린 항목

- 서버에 OpenAPI(springdoc) 노출 여부와 경로
- 서버 컴포넌트에서 API를 호출할 때 세션 쿠키 전달 방식
- 관리자 앱 운영 배포 시 `/api` 프록시 구성 (인프라와 함께 결정)
