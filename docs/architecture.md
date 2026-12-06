# 폴더 구조: FSD

web과 admin의 `src`는 [Feature-Sliced Design](https://feature-sliced.design/kr/)(FSD) 구조를 따릅니다. 코드를 레이어로 나누고, 위 레이어가 아래 레이어만 import하게 해서 수정 영향이 한 방향으로만 퍼지게 합니다.

## 레이어

위에서 아래로 import합니다. 아래 레이어는 위 레이어를 모릅니다.

| 레이어     | 두는 것                                                              | import할 수 있는 레이어                           |
| ---------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| `app`      | 앱 시작점, Provider, 전역 스타일, admin 라우트 파일                  | pages(views), widgets, features, entities, shared |
| `pages`    | 화면 하나. 아래 레이어를 조합해 화면을 구성. web은 `views`           | widgets, features, entities, shared               |
| `widgets`  | 여러 화면에서 쓰는 큰 블록 (헤더가 들어간 앱 셸, 푸터)               | features, entities, shared                        |
| `features` | 사용자 행동 하나 (답장하기, 친구 해제 등)                            | entities, shared                                  |
| `entities` | 업무 대상 (편지, 사용자 등)의 타입, 조회, 데모 저장소, 표시 컴포넌트 | shared                                            |
| `shared`   | 업무와 무관한 공통 코드 (API 클라이언트, 환경 변수, 범용 훅 등)      | 없음                                              |

- `packages/*`(`@thanksletter/ui`, `api`, `utils`)는 `shared`보다 아래에 있다고 보고 어느 레이어에서나 import합니다.
- `widgets`는 web에만 있습니다. 헤더와 앱 셸처럼 로그인 세션을 읽는 큰 블록이 여러 화면에 생겨서 도입했습니다. admin은 아직 쓰지 않습니다.
- FSD의 `processes` 레이어는 쓰지 않습니다.
- 레이어 폴더는 처음 코드가 생길 때 만듭니다. 빈 폴더를 미리 만들지 않습니다.

## slice와 segment

`pages`(web은 `views`), `widgets`, `features`, `entities`는 slice(업무 단위 폴더)로 나누고, slice 안은 segment(역할 폴더)로 나눕니다. `app`과 `shared`는 slice 없이 segment로 바로 나눕니다.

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
- entity끼리 서로 필요한 값은 import하지 않고 인자로 받습니다. 조합은 위 레이어에서 합니다. 예: `collectReceived(readUserId)`, `isMine(person, readUserId)`. 롤링 페이퍼 주인을 친구 목록에서 찾는 부분은 `views/rolling/model/owner-of.ts`에서 `entities/rolling-paper`와 `entities/friend`를 조합합니다. FSD의 `@x` 표기는 쓰지 않습니다.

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
    app/                  FSD app 레이어: QueryProvider, NavigationMarker, 전역 스타일
    views/                화면 (FSD pages 레이어)
      about, account, auth, friends, home, letter, letterbox, policy, rolling, write
    widgets/
      app-shell/          AppShell, Topbar, SiteHeader(프로필 메뉴, 정지 계정 이동 포함), SkipLink
      site-footer/        SiteFooter
    features/
      start-writing/      편지 쓰기 시작 (비로그인이면 로그인 후 돌아오기), 받는 사람을 정해 편지 쓰기로 넘기기
      save-draft/         편지 임시 저장, 작성 완료 표시, 임시 저장 삭제, 이어 쓰기
      send-letter/        편지 보내기와 보내기 확인 창
      share-letter/       보낸 편지 링크 복사
      read-letter/        받은 편지 읽음 표시와 보낸 편지 열람 표시
      reply-letter/       받은 편지에 답장하기
      keep-letter/        받은 편지를 편지함에 보관
      save-letter-image/  받은 편지를 이미지로 저장
      stop-sharing/       보낸 편지 링크 공개 중지와 다시 공개, 공개 중지 확인 창
      trash-letter/       받은 편지 휴지통 이동과 되돌리기, 영구 삭제, 휴지통 비우기 창
      restore-letter/     휴지통 편지 복원
      block-user/         편지 보낸 사람과 포스트잇 작성자 차단, 차단 확인 창
      report/             신고 이유 선택, 신고 접수 문구, 신고 확인 창
      unblock-user/       차단 해제와 되돌리기
      send-friend-request/  편지와 포스트잇 작성자에게 친구 요청, ID로 친구 요청 보내기, ID 입력 폼, 요청 확인 창과 결과 창
      answer-friend-request/  친구 요청 수락, 거절, 차단과 친구 요청 상세 창
      accept-invite/      초대 링크로 친구 맺기
      share-invite/       내 초대 링크 복사, 새로 만들기, 초대 링크 상자
      unfriend/           친구 해제와 되돌리기, 해제 확인 창
      edit-friend-memo/   친구 설명 수정 창
      login/              카카오 로그인 창, 로그인 완료 저장, 로그인 후 돌아올 주소 저장과 지우기
      agree-terms/        약관 동의 저장
      verify-phone/       번호 인증 완료 저장, 인증 건너뛰기
      edit-profile/       이름, 상태 메시지, ID 수정 창
      edit-notification/  알림 설정 변경
      logout/             로그아웃과 확인 창
      leave-account/      탈퇴와 확인 창
      appeal-suspension/  이용 정지 이의 신청 폼
      create-rolling-paper/  내 롤링 페이퍼와 그룹 롤링 페이퍼 만들기, 만들기 창
      edit-rolling-paper/ 롤링 페이퍼 이름, 배경, 설명 변경과 설정 창
      delete-rolling-paper/  롤링 페이퍼 삭제와 되돌리기
      join-rolling-paper/ 초대받은 롤링 페이퍼 참여
      manage-paper-members/  그룹 멤버 초대, 내보내기, 그룹 나가기와 멤버 창
      share-rolling-paper/  롤링 페이퍼 링크와 초대 링크 복사
      read-rolling-paper/ 내 롤링 페이퍼의 새 포스트잇 확인 표시
      write-note/         포스트잇 작성과 수정 저장
      edit-note/          포스트잇 색, 위치, 크기, 회전 저장
      delete-note/        포스트잇 삭제와 되돌리기
    entities/
      letter/             받은·보낸·휴지통 편지와 임시 저장, 편지 이미지 저장, LetterCard
      friend/             친구, 친구 요청, 연락처, 차단 목록, 친구 요청 버튼 상태
      rolling-paper/      롤링 페이퍼, 모임, 포스트잇
      user/               로그인 세션, 휴대폰 인증, 이용 정지, ID, 알림 설정
    shared/api/           api-client(브라우저), api-server(서버 전용), query-client-server
    shared/config/        환경 변수 스키마, 라우트 주소(routes.ts)
    shared/lib/           store(localStorage JSON), date, phone, clipboard, site-history, 범용 훅
    shared/ui/            RevealObserver, PersonText(이름과 보조 문구)
```

- 루트 `app/`(Next 라우트)와 `src/app`(FSD app 레이어)은 다른 폴더입니다. `@/app`은 `src/app`입니다.
- web은 FSD `pages` 레이어 이름을 `views`로 씁니다. `src/pages`가 있으면 Next가 Pages Router 폴더로 인식해서 루트 `app/`과 충돌하기 때문입니다. 역할과 규칙은 `pages`와 같습니다.
- 루트 `app/`의 라우트 파일은 `src/app`, `src/views`(index.ts), `src/shared`만 import합니다.
- 헤더는 `widgets/app-shell`의 `SiteHeader` 하나를 모든 페이지가 씁니다. 원본 디자인에서 헤더가 `.app` 안에 있고 받은 편지 페이지에는 헤더가 없어서 루트 레이아웃이 아니라 `AppShell` 안에서 그립니다. `AppShell`이 `SiteHeader`를 그리므로 둘은 한 slice에 둡니다. 홈과 서비스 소개 페이지는 `AppShell` 없이 `SiteHeader`를 직접 씁니다.
- 데모 데이터는 서버 없이 각 entity의 `api/demo-*.ts`에서 localStorage와 sessionStorage로 저장합니다. 로그인한 사용자는 `entities/user/api/demo-user.ts`, 로그인 후 돌아갈 주소는 `entities/user/api/demo-return-to.ts`, 세션 구독 훅은 `entities/user/model/use-demo-session.ts`, 편지는 `entities/letter/api/demo-letters.ts`처럼 대상별로 나눕니다. API를 연결하면 같은 자리에 `queryOptions`를 둡니다.
- 사용자 행동은 화면 흐름과 얽혀 있어도 feature에 둡니다. 저장소 변경 호출, 결과 문구, 되돌리기 데이터, 그 행동에만 쓰는 창과 폼 UI가 feature에 들어갑니다. view는 entity의 조회 함수(`read*`, `find*` 등)만 직접 부르고, 저장소를 바꾸는 함수(`save*`, `update*`, `remove*`, `mark*`, `clear*` 등)는 feature를 거쳐 부릅니다.
- 단계 전환, 창과 메뉴 닫기, 목록 새로고침, 상세 닫기, 선택 상태, URL 변경, 제스처 계산, 타이머 같은 화면 흐름은 view에 둡니다. view는 feature 함수의 반환값(결과 문구, 새 목록, 새 id)과 feature 훅에 넘긴 콜백으로 흐름을 조합합니다.
  - 예: 편지함 view는 메뉴를 닫고 `useMoveToTrash(refresh)`로 받은 함수에 `closeDetail`을 넘깁니다. feature가 `저장 -> 새로고침 -> 상세 닫기 -> 알림` 순서로 부릅니다.
  - 예: 롤링 페이퍼 view는 제스처로 계산한 포스트잇을 `placeNote`에 넘겨 저장하고, 돌려받은 목록으로 화면을 갱신합니다. 포스트잇 삭제는 `useDeleteNote`에 `onDelete`, `onRestore`, `isCurrent` 콜백을 넘깁니다.
- 화면 안내를 다시 띄우지 않으려고 남기는 표시(롤링 페이퍼 첫 안내와 사용법 안내)는 업무 데이터가 아니라 화면 상태라서 view의 `paper-texts.ts`에 둡니다.
- feature의 창과 폼은 자기 스타일을 feature 안의 `*.module.scss`에 둡니다. view와 함께 쓰는 규칙은 복사하지 않고 view의 클래스를 `className` prop으로 받습니다. 예: `FriendIdForm`의 `labelClassName`. 다른 파일의 클래스를 가리키는 선택자(`.dialog .title`처럼)는 CSS Module에서 해시가 달라 깨지므로 한 module 안의 클래스끼리만 씁니다.
- 여러 feature가 함께 쓰는 view 컴포넌트는 props로 넘깁니다. 예: 롤링 페이퍼 만들기 창과 설정 창은 view의 무늬, 색 선택기를 `pickers` prop으로 받습니다.
- 여러 feature를 함께 쓰는 창은 view에 둡니다. 예: 친구 추가 창은 `share-invite`의 초대 링크 상자와 `send-friend-request`의 ID 입력 폼을 조합합니다.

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

1. 어느 레이어인지 정합니다. 업무 대상이면 `entities`, 사용자 행동이면 `features`, 여러 화면에서 쓰는 큰 블록이면 `widgets`, 화면이면 `pages`(web은 `views`)입니다.
2. `src/{레이어}/{slice 이름}/`을 kebab-case로 만들고 필요한 segment(`ui`, `model`, `api`, `lib`)만 만듭니다.
3. 밖에서 쓸 것만 `index.ts`에서 export합니다.
4. `pnpm lint`로 import 방향을 확인합니다.
