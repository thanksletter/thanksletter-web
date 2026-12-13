# 작업 가이드

자주 하는 작업의 순서를 정리합니다. 왜 이렇게 정했는지는 [decisions.md](decisions.md)에 있습니다.

## 어디에 무엇을 두나

web과 admin의 `src`는 FSD 레이어(`shared` → `entities` → `features` → `widgets` → `pages` → `app`)로 나눕니다. web은 `pages` 대신 `views`를 씁니다. `widgets`는 지금 web에만 있습니다. 레이어별로 두는 것과 import 규칙은 [architecture.md](architecture.md)에 있습니다.

```text
apps/web/
  app/                              Next 라우트 파일 (error, loading, not-found 포함)
  src/app/                          QueryProvider, NavigationMarker, 전역 스타일
  src/views/                        화면 (FSD pages 레이어)
  src/widgets/                      AppShell, SiteHeader, Topbar, SiteFooter
  src/features/                     사용자 행동 (편지 쓰기 시작, 로그아웃, 친구 해제 등)
  src/entities/                     업무 대상 (letter, friend, rolling-paper, user)과 데모 저장소
  src/shared/lib/                   store, date, phone, clipboard, site-history 같은 범용 함수와 훅
  src/shared/api/api-client.ts      http, apiClient (클라이언트 컴포넌트)
  src/shared/api/api-server.ts      httpServer, apiServer (서버 컴포넌트 전용)
  src/shared/api/query-client-server.ts  서버 컴포넌트용 요청 단위 QueryClient
  src/shared/config/env.ts          환경 변수 스키마
apps/admin/src/
  app/routes/                       파일 기반 라우트 (TanStack Router)
  app/ui/                           AppShell, 라우트 로딩·에러·404 화면
  pages/                            화면
  shared/api/api.ts                 http, apiClient
  shared/config/env.ts              환경 변수 스키마
packages/ui/src/                    토큰, 공통 컴포넌트, Radix 래퍼, AsyncBoundary
packages/api/src/                   createHttp, createApiClient, createQueryClient, unwrap, schema.gen.ts
packages/utils/src/                 classNames 등 유틸
```

## Radix 컴포넌트 추가

Radix는 쓸 때마다 개별 패키지를 `packages/ui`에 설치합니다. 통합 패키지 `radix-ui`는 쓰지 않습니다.

1. 패키지를 설치합니다.

   ```sh
   pnpm --filter @thanksletter/ui add @radix-ui/react-popover
   ```

2. `packages/ui/src/popover.tsx`와 `popover.module.scss`를 만들고 Radix를 감쌉니다. 상태가 있는 Radix 컴포넌트는 첫 줄에 `'use client';`를 씁니다.

   ```tsx
   'use client';

   import * as PopoverPrimitive from '@radix-ui/react-popover';
   import type { ReactNode } from 'react';

   import styles from './popover.module.scss';

   export const Popover = PopoverPrimitive.Root;
   export const PopoverTrigger = PopoverPrimitive.Trigger;

   export function PopoverContent({ children }: { children: ReactNode }) {
     return (
       <PopoverPrimitive.Portal>
         <PopoverPrimitive.Content className={styles.content} sideOffset={8}>
           {children}
         </PopoverPrimitive.Content>
       </PopoverPrimitive.Portal>
     );
   }
   ```

3. `packages/ui/package.json`의 `exports`에 경로를 추가합니다. `'use client'` 컴포넌트는 `layer`, `toast`처럼 별도 경로로 내보내고, 서버 컴포넌트에서도 쓸 수 있는 컴포넌트(`Button` 등)만 `src/index.ts`에 모읍니다.

   ```json
   "exports": {
     ".": "./src/index.ts",
     "./async-boundary": "./src/async-boundary.tsx",
     "./layer": "./src/layer.tsx",
     "./popover": "./src/popover.tsx",
     "./scroll-sideways": "./src/scroll-sideways.ts",
     "./toast": "./src/toast.tsx",
     "./tokens.css": "./src/tokens.css"
   }
   ```

4. 앱에서는 `@thanksletter/ui/popover`로 import합니다. 앱에서 `@radix-ui/*`를 직접 import하지 않습니다.

## 색이나 간격 값 추가

1. `packages/ui/src/tokens.css`에 CSS 변수를 추가합니다. 가능하면 디자인 레포의 `design/styles/tokens.css`와 같은 이름을 씁니다.
2. 컴포넌트 SCSS에서는 `var(--이름)`으로만 씁니다. hex, `white`, `rgb()`를 직접 쓰면 Stylelint 오류가 납니다.

## API 호출

### 서버 스펙이 있을 때: 타입 있는 클라이언트

```sh
pnpm api:generate
```

서버를 로컬에서 띄운 상태여야 합니다. 기본 주소는 `http://127.0.0.1:8080/v3/api-docs`이고, `THANKSLETTER_OPENAPI_URL`로 바꿀 수 있습니다. 생성된 `schema.gen.ts`는 커밋합니다.

```tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@thanksletter/api';

import { apiClient } from '@/shared/api/api-client';

export function useLetter(letterId: number) {
  return useQuery({
    queryKey: ['letters', letterId],
    queryFn: () =>
      unwrap(apiClient.GET('/api/letters/{letterId}', { params: { path: { letterId } } })),
  });
}
```

### 스펙이 없을 때: ky + zod

```tsx
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { http } from '@/shared/api/api-client';

const meSchema = z.object({ data: z.object({ displayName: z.string() }) });

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => http.get('api/auth/me').json(meSchema),
  });
}
```

- ky에 넘기는 경로는 `api/...`처럼 앞에 `/`를 붙이지 않습니다.
- 2xx가 아니면 `HTTPError`가 던져지고, 응답 본문은 `error.data`에 있습니다. `isHTTPError(error)`로 확인합니다.
- queryKey는 `['리소스', id, 조건]` 순서로, 넓은 범위부터 씁니다. 같은 리소스는 같은 첫 번째 키를 씁니다.
- 업무 대상의 조회는 `entities/{대상}/api`에 `queryOptions`로 두고, 저장·삭제 같은 행동은 `features/{행동}`에 둡니다. 화면 흐름과 얽힌 행동도 행동 자체는 feature에 두고, 단계 전환이나 목록 새로고침 같은 화면 흐름만 view가 조합합니다. 기준은 [architecture.md](architecture.md)에 있습니다.

### 서버 컴포넌트에서

```tsx
import { apiServer, httpServer } from '@/shared/api/api-server';
```

`api-server.ts`는 `server-only`라서 클라이언트 컴포넌트에서 import하면 빌드 오류가 납니다.

## 로딩·에러 격리 (Suspense + ErrorBoundary)

화면을 독립된 영역으로 나누고, 각 영역의 로딩과 에러를 그 안에서 처리합니다. 한 영역이 실패해도 나머지 화면은 그대로 보입니다.

| 상황                         | 처리                                                                |
| ---------------------------- | ------------------------------------------------------------------- |
| 컴포넌트 단위 데이터 조회    | `useSuspenseQuery` + `<AsyncBoundary>`                              |
| 페이지 전체 실패             | web: `app/error.tsx`, admin: 라우터 `defaultErrorComponent`         |
| 페이지 전환 중 로딩          | web: `app/loading.tsx`, admin: 라우터 `defaultPendingComponent`     |
| 없는 페이지                  | web: `app/not-found.tsx`, admin: 라우터 `defaultNotFoundComponent`  |
| 저장·삭제 같은 mutation 실패 | `useMutation`의 `onError`에서 직접 처리 (화면을 에러로 바꾸지 않음) |
| 이벤트 핸들러 안의 에러      | 경계로 보내야 하면 `useErrorBoundary().showBoundary(error)`         |
| 로그인 만료 같은 공통 에러   | 안쪽 경계에서 `shouldCatch`로 통과시키고 바깥 경계에서 처리         |

- 조회는 기본으로 `useSuspenseQuery`를 씁니다. `data`가 항상 있어서 `undefined` 처리가 필요 없습니다.
- `useQuery`는 `enabled`로 조건부 조회가 필요할 때만 씁니다 (`useSuspenseQuery`에는 `enabled`가 없음).
- `AsyncBoundary`의 "다시 시도"는 경계 안의 실패한 쿼리를 다시 실행합니다.

### 컴포넌트에서 격리하기

조회는 `entities`의 `queryOptions`를 `useSuspenseQuery`로 쓰고, 화면에서 `AsyncBoundary`로 감쌉니다. 전체 예시(entity → feature → page → 라우트)는 [architecture.md의 예시](architecture.md#예시-편지-상세-화면)에 있습니다.

```tsx
'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { LetterCard, letterQuery } from '@/entities/letter';
import { http } from '@/shared/api/api-client';

function LetterContent({ letterId }: { letterId: number }) {
  const { data: letter } = useSuspenseQuery(letterQuery(http, letterId));
  return <LetterCard letter={letter} />;
}

export function LetterSection({ letterId }: { letterId: number }) {
  return (
    <AsyncBoundary>
      <LetterContent letterId={letterId} />
    </AsyncBoundary>
  );
}
```

로딩·에러 화면을 바꾸려면 props를 넘깁니다.

```tsx
<AsyncBoundary
  pendingFallback={<LetterSkeleton />}
  errorFallback={({ reset }) => <ErrorFallback title="편지를 불러오지 못했어요" onRetry={reset} />}
  shouldCatch={(error) => !(isHTTPError(error) && error.response.status === 401)}
  resetKeys={[letterId]}
>
  <LetterContent letterId={letterId} />
</AsyncBoundary>
```

- `shouldCatch`가 `false`를 돌려주면 이 경계는 에러를 처리하지 않고 바깥 경계로 넘깁니다.
- `resetKeys`의 값이 바뀌면 에러 상태가 자동으로 풀립니다 (다른 편지로 이동한 경우 등).

### web: 서버에서 미리 불러오기

첫 화면에 바로 보여야 하는 데이터는 views 화면의 서버 컴포넌트에서 prefetch하고 `HydrationBoundary`로 넘깁니다. 클라이언트의 `useSuspenseQuery`는 같은 queryKey의 캐시를 그대로 씁니다. 코드는 [architecture.md의 views/letter](architecture.md#3-viewsletter-web의-pages-레이어)에 있습니다.

- `prefetchQuery`는 실패해도 throw하지 않습니다. 실패한 쿼리는 클라이언트에서 다시 실행되고, 그래도 실패하면 `AsyncBoundary`가 에러 화면을 보여 줍니다.
- prefetch하지 않은 `useSuspenseQuery`도 동작합니다. 서버 렌더링 중에 한 번 요청하고, 실패하면 그 영역만 클라이언트에서 다시 렌더링합니다.
- 서버 렌더링 중 요청에는 아직 브라우저 쿠키가 전달되지 않습니다. 로그인이 필요한 데이터는 쿠키 전달 방식이 정해질 때까지 클라이언트에서 조회합니다 ([decisions.md](decisions.md#열린-항목)).

### admin: loader에서 미리 불러오기

```tsx
export const Route = createFileRoute('/letters/$letterId')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(letterQuery(http, Number(params.letterId))),
  component: LetterPage,
});
```

- loader가 실패하면 라우트 전체가 `RouteError`(다시 시도 버튼)로 바뀝니다.
- 화면 일부만 실패해도 되는 데이터는 loader에 넣지 않고 컴포넌트에서 `useSuspenseQuery` + `AsyncBoundary`로 조회합니다.

### 이벤트 핸들러의 에러를 경계로 보내기

에러 경계는 렌더링 중 에러만 잡습니다. 클릭 핸들러 같은 곳에서 화면을 에러 상태로 바꿔야 하면 `showBoundary`를 씁니다.

```tsx
import { useErrorBoundary } from '@thanksletter/ui/async-boundary';

const { showBoundary } = useErrorBoundary();

async function handleDownload() {
  try {
    await download();
  } catch (error) {
    showBoundary(error);
  }
}
```

## 폼 (TanStack Form + zod)

폼과 확인 창은 사용자 행동이므로 `features/{행동}/ui`에 두고, 그 UI만 쓰는 스타일은 같은 폴더의 `*.module.scss`에 둡니다. 예: `src/features/edit-friend-memo/ui/memo-dialog.tsx`, `memo-dialog.module.scss`. view와 함께 쓰는 스타일은 view의 클래스를 `className` prop으로 받습니다. 편지 쓰기나 휴대폰 인증처럼 여러 단계로 이루어진 화면의 폼은 view에 둡니다.

```tsx
'use client';

import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@thanksletter/ui';
import { z } from 'zod';

import { http } from '@/shared/api/api-client';

const nicknameSchema = z.object({
  nickname: z.string().min(2, '두 글자 이상 입력해 주세요.'),
});

export function NicknameForm() {
  const mutation = useMutation({
    mutationFn: (value: z.infer<typeof nicknameSchema>) =>
      http.patch('api/me', { json: value }).json(),
  });
  const form = useForm({
    defaultValues: { nickname: '' },
    validators: { onChange: nicknameSchema },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(value);
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="nickname">
        {(field) => (
          <>
            <input
              aria-label="닉네임"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
            />
            {field.state.meta.errors.map((error) => (
              <p key={error?.message}>{error?.message}</p>
            ))}
          </>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => (
          <Button type="submit" disabled={!canSubmit}>
            저장
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
```

## 관리자 라우트 추가

`apps/admin/src/app/routes`에 파일을 만들면 `pnpm dev:admin`이 실행 중일 때 `src/app/routeTree.gen.ts`가 자동으로 갱신됩니다. 라우트 파일에는 경로, loader, 화면 연결만 두고, 화면은 `src/pages/{화면}`에 만듭니다.

| 파일                       | 주소                     |
| -------------------------- | ------------------------ |
| `routes/index.tsx`         | `/`                      |
| `routes/users/index.tsx`   | `/users`                 |
| `routes/users/$userId.tsx` | `/users/:userId`         |
| `routes/-helpers.ts`       | 라우트 아님 (`-`로 시작) |

```tsx
import { createFileRoute } from '@tanstack/react-router';

import { DashboardPage } from '@/pages/dashboard';

export const Route = createFileRoute('/')({
  component: DashboardPage,
});
```

- `routeTree.gen.ts`는 직접 수정하지 않고 생성된 상태 그대로 커밋합니다.

## 테스트

대상 파일 옆에 `*.test.ts` 또는 `*.test.tsx`를 둡니다. 예시는 `packages/utils/src/index.test.ts`, `packages/ui/src/button.test.tsx`에 있습니다.

```sh
pnpm test
pnpm --filter @thanksletter/ui exec vitest
```

두 번째 명령은 해당 패키지를 watch 모드로 실행합니다.

## 의존성 추가

설치할 패키지(workspace)를 지정해서 추가합니다. 루트에는 lint, 테스트 같은 공통 개발 도구만 둡니다.

```sh
pnpm --filter @thanksletter/web add date-fns
pnpm --filter @thanksletter/admin add -D @types/something
```

새 라이브러리를 도입하면 [decisions.md](decisions.md)에 이유를 남깁니다.

## PR 전에

```sh
pnpm check
pnpm build
```

커밋할 때 바뀐 파일은 훅이 자동으로 고치고 검사합니다. 훅이 동작하지 않으면 `pnpm install`을 다시 실행합니다.
