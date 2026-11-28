# 폴더 구조: FSD

web과 admin의 `src`는 [Feature-Sliced Design](https://feature-sliced.design/kr/)(FSD) 구조를 따릅니다. 코드를 레이어로 나누고, 위 레이어가 아래 레이어만 import하게 해서 수정 영향이 한 방향으로만 퍼지게 합니다.

## 레이어

위에서 아래로 import합니다. 아래 레이어는 위 레이어를 모릅니다.

| 레이어     | 두는 것                                                       | import할 수 있는 레이어                  |
| ---------- | ------------------------------------------------------------- | ---------------------------------------- |
| `app`      | 앱 시작점, Provider, 전역 스타일, 레이아웃, admin 라우트 파일 | pages(views), features, entities, shared |
| `pages`    | 화면 하나. 아래 레이어를 조합해 화면을 구성. web은 `views`    | features, entities, shared               |
| `features` | 사용자 행동 하나 (답장 보내기, 닉네임 변경 등)                | entities, shared                         |
| `entities` | 업무 대상 (편지, 사용자 등)의 타입, 조회, 표시 컴포넌트       | shared                                   |
| `shared`   | 업무와 무관한 공통 코드 (API 클라이언트, 환경 변수 등)        | 없음                                     |

- `packages/*`(`@thanksletter/ui`, `api`, `utils`)는 `shared`보다 아래에 있다고 보고 어느 레이어에서나 import합니다.
- FSD의 `widgets`, `processes` 레이어는 쓰지 않습니다. 여러 화면에서 쓰는 큰 블록이 생기면 그때 다시 정합니다.
- 레이어 폴더는 처음 코드가 생길 때 만듭니다. 빈 폴더를 미리 만들지 않습니다.

## slice와 segment

`pages`(web은 `views`), `features`, `entities`는 slice(업무 단위 폴더)로 나누고, slice 안은 segment(역할 폴더)로 나눕니다. `app`과 `shared`는 slice 없이 segment로 바로 나눕니다.

```text
src/entities/letter/        slice
  api/letter-query.ts       segment: 서버 조회 (queryOptions)
  model/letter.ts           segment: 타입, zod 스키마, 상태
  ui/letter-card.tsx        segment: 컴포넌트
  lib/                      segment: 이 slice에서만 쓰는 함수
  index.ts                  공개 API
```

- **slice는 `index.ts`로만 import합니다.** `@/entities/letter`는 되고, `@/entities/letter/ui/letter-card`는 안 됩니다.
- **같은 레이어의 다른 slice는 import하지 않습니다.** `features/send-reply`가 `features/change-nickname`을 import할 수 없습니다. 둘을 함께 쓰려면 위 레이어(`pages`)에서 조합하고, 공통 부분은 아래 레이어로 내립니다.
- slice 안의 파일끼리는 상대 경로(`../model/letter`)로 import합니다.
- `shared`는 slice가 없어서 파일을 직접 import합니다. 예: `@/shared/api/api-client`

## 앱별 구조

`@/`는 각 앱의 `src/`를 가리킵니다.

### web (Next.js)

```text
apps/web/
  app/                    Next 라우트 파일만 둠. 화면은 src/views에서 가져옴
    layout.tsx
    page.tsx              export { HomePage as default } from '@/views/home'
    error.tsx, global-error.tsx, loading.tsx, not-found.tsx
  src/
    app/                  FSD app 레이어: QueryProvider, SiteHeader, 전역 스타일
    views/home/           홈 화면 (FSD pages 레이어)
    shared/api/           api-client(브라우저), api-server(서버 전용), query-client-server
    shared/config/        환경 변수 스키마
```

- 루트 `app/`(Next 라우트)와 `src/app`(FSD app 레이어)은 다른 폴더입니다. `@/app`은 `src/app`입니다.
- web은 FSD `pages` 레이어 이름을 `views`로 씁니다. `src/pages`가 있으면 Next가 Pages Router 폴더로 인식해서 루트 `app/`과 충돌하기 때문입니다. 역할과 규칙은 `pages`와 같습니다.
- 루트 `app/`의 라우트 파일은 `src/app`, `src/views`(index.ts), `src/shared`만 import합니다.

### admin (Vite + TanStack Router)

```text
apps/admin/src/
  app/
    main.tsx              시작점
    routes/               파일 기반 라우트. 화면은 pages에서 가져옴
    routeTree.gen.ts      자동 생성
    ui/                   AppShell, 라우트 로딩·에러·404 화면
  pages/dashboard/        대시보드 화면
  shared/api/api.ts       http, apiClient
  shared/config/env.ts    환경 변수 스키마
```

## 예시: 편지 상세 화면

web 기준입니다. 편지를 조회하는 entity, 답장을 보내는 feature, 둘을 조합하는 view(화면), 그리고 Next 라우트 파일 순서로 만듭니다.

### 1. entities/letter

```ts
// src/entities/letter/model/letter.ts
import { z } from 'zod';

export const letterSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
});

export type Letter = z.infer<typeof letterSchema>;
```

```ts
// src/entities/letter/api/letter-query.ts
import { queryOptions } from '@tanstack/react-query';
import type { KyInstance } from '@thanksletter/api';
import { z } from 'zod';

import { letterSchema } from '../model/letter';

const letterResponseSchema = z.object({ data: letterSchema });

export const letterQuery = (http: KyInstance, letterId: number) =>
  queryOptions({
    queryKey: ['letters', letterId],
    queryFn: async () =>
      (await http.get(`api/letters/${letterId}`).json(letterResponseSchema)).data,
  });
```

```tsx
// src/entities/letter/ui/letter-card.tsx
import type { Letter } from '../model/letter';

export function LetterCard({ letter }: { letter: Letter }) {
  return (
    <article>
      <h2>{letter.title}</h2>
      <p>{letter.content}</p>
    </article>
  );
}
```

```ts
// src/entities/letter/index.ts
export { letterQuery } from './api/letter-query';
export { type Letter, letterSchema } from './model/letter';
export { LetterCard } from './ui/letter-card';
```

- `letterQuery`는 ky 인스턴스를 인자로 받습니다. 서버 컴포넌트는 `httpServer`, 클라이언트는 `http`를 넘겨서 같은 queryKey를 씁니다.

### 2. features/send-reply

```tsx
// src/features/send-reply/ui/send-reply-button.tsx
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@thanksletter/ui';

import type { Letter } from '@/entities/letter';
import { http } from '@/shared/api/api-client';

export function SendReplyButton({ letter }: { letter: Letter }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      http.post(`api/letters/${letter.id}/replies`, { json: { content: '고마워요' } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['letters', letter.id] }),
  });

  return (
    <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
      답장 보내기
    </Button>
  );
}
```

```ts
// src/features/send-reply/index.ts
export { SendReplyButton } from './ui/send-reply-button';
```

### 3. views/letter (web의 pages 레이어)

```tsx
// src/views/letter/ui/letter-section.tsx
'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { LetterCard, letterQuery } from '@/entities/letter';
import { SendReplyButton } from '@/features/send-reply';
import { http } from '@/shared/api/api-client';

function LetterContent({ letterId }: { letterId: number }) {
  const { data: letter } = useSuspenseQuery(letterQuery(http, letterId));
  return (
    <>
      <LetterCard letter={letter} />
      <SendReplyButton letter={letter} />
    </>
  );
}

export function LetterSection({ letterId }: { letterId: number }) {
  return (
    <AsyncBoundary resetKeys={[letterId]}>
      <LetterContent letterId={letterId} />
    </AsyncBoundary>
  );
}
```

```tsx
// src/views/letter/ui/letter-page.tsx
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

import { letterQuery } from '@/entities/letter';
import { httpServer } from '@/shared/api/api-server';
import { getServerQueryClient } from '@/shared/api/query-client-server';

import { LetterSection } from './letter-section';

export async function LetterPage({ params }: PageProps<'/letters/[letterId]'>) {
  const letterId = Number((await params).letterId);
  const queryClient = getServerQueryClient();
  await queryClient.prefetchQuery(letterQuery(httpServer, letterId));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <LetterSection letterId={letterId} />
    </HydrationBoundary>
  );
}
```

```ts
// src/views/letter/index.ts
export { LetterPage } from './ui/letter-page';
```

### 4. Next 라우트

```tsx
// app/letters/[letterId]/page.tsx
export { LetterPage as default } from '@/views/letter';
```

admin은 `src/app/routes`의 라우트 파일에서 page를 가져옵니다. entity, feature, page는 admin의 `src` 안에 별도로 만듭니다. 앱 사이에는 import하지 않습니다.

```tsx
// src/app/routes/letters/$letterId.tsx
import { createFileRoute } from '@tanstack/react-router';

import { letterQuery } from '@/entities/letter';
import { LetterPage } from '@/pages/letter';
import { http } from '@/shared/api/api';

export const Route = createFileRoute('/letters/$letterId')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(letterQuery(http, Number(params.letterId))),
  component: LetterPage,
});
```

## lint로 확인하는 것

`eslint-plugin-boundaries`가 아래 import를 오류로 표시합니다. 설정은 루트 `eslint.config.js`의 `fsdElements`, `fsdPolicies`에 있습니다.

| 예                                                            | 이유                          |
| ------------------------------------------------------------- | ----------------------------- |
| `shared`에서 `@/entities/letter` import                       | 아래 레이어가 위 레이어 참조  |
| `features/send-reply`에서 `@/features/change-nickname` import | 같은 레이어의 다른 slice 참조 |
| `views`에서 `@/entities/letter/ui/letter-card` import         | `index.ts`를 거치지 않음      |
| admin에서 web의 `src` import                                  | 다른 앱 참조                  |

```text
error  FSD 규칙 위반: shared에서 entities을(를) import할 수 없습니다. ...  boundaries/dependencies
```

## 새 slice 만들기

1. 어느 레이어인지 정합니다. 업무 대상이면 `entities`, 사용자 행동이면 `features`, 화면이면 `pages`(web은 `views`)입니다.
2. `src/{레이어}/{slice 이름}/`을 kebab-case로 만들고 필요한 segment(`ui`, `model`, `api`, `lib`)만 만듭니다.
3. 밖에서 쓸 것만 `index.ts`에서 export합니다.
4. `pnpm lint`로 import 방향을 확인합니다.
