import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { LetterboxPage } from './letterbox-page';

const mocks = vi.hoisted(() => ({
  get: vi.fn<
    (
      path: string,
      options?: { searchParams?: Record<string, unknown>; signal?: AbortSignal },
    ) => unknown
  >(),
  post: vi.fn<(path: string) => unknown>(),
  remove: vi.fn<(path: string) => unknown>(),
  router: { push: vi.fn(), replace: vi.fn() },
  toast: { show: vi.fn(), hide: vi.fn() },
}));

vi.mock('@/shared/api/api-client', () => ({
  http: { get: mocks.get, post: mocks.post, delete: mocks.remove },
}));
vi.mock('next/navigation', () => ({
  useRouter: () => mocks.router,
  usePathname: () => location.pathname,
  useSearchParams: () => new URLSearchParams(location.search),
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));

Object.defineProperties(HTMLDialogElement.prototype, {
  showModal: {
    value(this: HTMLDialogElement) {
      this.open = true;
    },
    configurable: true,
  },
  close: {
    value(this: HTMLDialogElement) {
      this.open = false;
    },
    configurable: true,
  },
});

const date = '2026-12-05T11:00:00Z';
const note = (noteSeq: number, senderUserSeq: number, name: string) => ({
  noteSeq,
  senderUserSeq,
  senderNickname: name,
  preview: `${name} 미리 보기`,
  content: `${name} 편지 전체`,
  signature: name,
  receivedAt: date,
  status: 'READ',
  hasPhoto: false,
  photos: [],
  readAt: date,
});
const minseo = note(15, 8, '민서');
const jihoon = note(16, 9, '지훈');
const sentNote = {
  noteSeq: 25,
  recipientUserSeq: 8,
  recipientNickname: '민서',
  preview: '보낸 편지 일부',
  sentAt: date,
  readAt: null,
};

const ok = (data: unknown) => ({
  json: () => Promise.resolve({ code: 200, message: '', data }),
});
const fail = (status: number) => ({
  json: () =>
    Promise.reject(
      new HTTPError(
        new Response(null, { status }),
        new Request('http://localhost/api'),
        {} as never,
      ),
    ),
});

const searchesOf = (path: string) =>
  mocks.get.mock.calls.filter(([called]) => called === path).map(([, options]) => options);
const SETTLED_MS = 350;
const pending = () => ({ json: () => new Promise(() => undefined) });

function renderLetterbox(search = '', staleTime = 60_000, state: object | null = null) {
  history.replaceState(state, '', `${routes.letterbox}${search}`);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime } },
  });
  return render(
    <QueryClientProvider client={client}>
      <LetterboxPage />
    </QueryClientProvider>,
  );
}

const item = (code: number) => document.querySelector(`button[data-code="${code}"]`);
let searchResult: (keyword: unknown, index: unknown) => unknown;

async function type(label: string, value: string) {
  fireEvent.change(await screen.findByRole('searchbox', { name: label }), { target: { value } });
}

describe('편지함 검색', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    saveUser('지민', 3);
    searchResult = () => ok([minseo]);
    mocks.get.mockImplementation((path, options) => {
      if (path === '/api/notes/received') return ok([jihoon, minseo]);
      if (path === '/api/notes/received/unread/count') return ok({ unreadCount: 0 });
      if (path === '/api/notes/sent') return ok([sentNote]);
      if (path === '/api/notes/trash') return ok([]);
      if (path === '/api/guest-notes/sent') return ok([]);
      if (path === '/api/notes/received/search' || path === '/api/notes/sent/search') {
        return searchResult(options?.searchParams?.keyword, options?.searchParams?.index);
      }
      return fail(404);
    });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('입력을 멈춘 후 서버에서 편지 전체를 검색하고 결과를 표시한다', async () => {
    renderLetterbox();
    await type('받은 편지 검색', '편');
    await type('받은 편지 검색', ' 편지 전체 ');

    await waitFor(() => expect(item(15)).toBeInTheDocument());
    expect(item(16)).not.toBeInTheDocument();
    expect(searchesOf('/api/notes/received/search')).toEqual([
      expect.objectContaining({ searchParams: { keyword: '편지 전체', limit: 20 } }),
    ]);
    expect(screen.getByRole('searchbox', { name: '받은 편지 검색' })).toHaveAttribute(
      'placeholder',
      '이름이나 내용으로 찾기',
    );
  });

  it('검색어를 바꾸면 이전 검색 요청을 취소한다', async () => {
    searchResult = (keyword) => (keyword === '민서' ? pending() : ok([jihoon]));
    renderLetterbox();
    await type('받은 편지 검색', '민서');
    await waitFor(() => expect(searchesOf('/api/notes/received/search')).toHaveLength(1));
    await type('받은 편지 검색', '지훈');

    await waitFor(() => expect(item(16)).toBeInTheDocument());
    expect(item(15)).not.toBeInTheDocument();
    expect(searchesOf('/api/notes/received/search')[0]?.signal?.aborted).toBe(true);
  });

  it('검색하는 동안 진행 상태를 표시하고 결과가 없으면 안내한다', async () => {
    let resolve: (value: unknown) => void = () => undefined;
    searchResult = () => ({
      json: () =>
        new Promise((done) => {
          resolve = done;
        }),
    });
    renderLetterbox();
    await type('받은 편지 검색', '없는 말');

    expect(await screen.findByText('편지를 찾는 중이에요')).toBeInTheDocument();
    await waitFor(() => expect(searchesOf('/api/notes/received/search')).toHaveLength(1));
    expect(screen.getByText('편지를 찾는 중이에요')).toBeInTheDocument();
    resolve({ code: 200, message: '', data: [] });
    expect(await screen.findByText("'없는 말'에 맞는 편지가 없어요")).toBeInTheDocument();
    expect(screen.queryByText('편지를 찾는 중이에요')).not.toBeInTheDocument();
  });

  it('검색이 실패하면 안내하고 다시 시도한다', async () => {
    searchResult = () => fail(500);
    renderLetterbox();
    await type('받은 편지 검색', '민서');

    expect(await screen.findByText('편지를 검색하지 못했어요')).toBeInTheDocument();
    searchResult = () => ok([minseo]);
    fireEvent.click(screen.getByRole('button', { name: '다시 검색' }));
    await waitFor(() => expect(item(15)).toBeInTheDocument());
    expect(item(16)).not.toBeInTheDocument();
  });

  it('검색 결과를 끝까지 내리면 마지막 편지 다음부터 이어 불러온다', async () => {
    const first = Array.from({ length: 20 }, (_, index) => note(100 - index, 8, `민서${index}`));
    searchResult = (_keyword, index) => (index === 81 ? ok([minseo]) : ok(first));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private readonly callback: IntersectionObserverCallback) {}
        observe() {
          this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this as never);
        }
        disconnect() {
          return undefined;
        }
      },
    );
    renderLetterbox();
    await type('받은 편지 검색', '민서');

    await waitFor(() => expect(item(15)).toBeInTheDocument());
    expect(item(81)).toBeInTheDocument();
    expect(searchesOf('/api/notes/received/search')[1]).toMatchObject({
      searchParams: { keyword: '민서', limit: 20, index: 81 },
    });
  });

  it('보낸 편지는 보낸 편지 검색을 사용한다', async () => {
    searchResult = () => ok([]);
    renderLetterbox('?tab=sent');
    await type('보낸 편지 검색', '고마워');

    expect(await screen.findByText("'고마워'에 맞는 편지가 없어요")).toBeInTheDocument();
    expect(searchesOf('/api/notes/sent/search')).toHaveLength(1);
  });

  it('서버에 검색 기능이 없으면 화면에 불러온 목록에서 찾는다', async () => {
    searchResult = () => fail(404);
    renderLetterbox();
    await type('받은 편지 검색', '지훈');

    await waitFor(() => expect(item(15)).not.toBeInTheDocument());
    await waitFor(() => expect(item(16)).toBeInTheDocument());
    expect(screen.getByRole('searchbox', { name: '받은 편지 검색' })).toHaveAttribute(
      'placeholder',
      '이름이나 편지 앞부분으로 찾기',
    );
    await type('받은 편지 검색', '없는 말');
    expect(
      await screen.findByText("이름과 편지 앞부분에서 '없는 말' 검색 결과가 없어요"),
    ).toBeInTheDocument();
  });
  it('이전 서버가 보낸 편지 검색에 400을 응답하면 화면에 불러온 목록에서 찾는다', async () => {
    searchResult = () => fail(400);
    renderLetterbox('?tab=sent');
    await type('보낸 편지 검색', '없는 말');

    expect(
      await screen.findByText("이름과 편지 앞부분에서 '없는 말' 검색 결과가 없어요"),
    ).toBeInTheDocument();
    expect(screen.queryByText('편지를 검색하지 못했어요')).not.toBeInTheDocument();
  });

  it('이전에 성공한 검색을 다시 조회하다 실패하면 실패 안내와 다시 검색을 표시한다', async () => {
    searchResult = () => ok([]);
    renderLetterbox('', 0);
    await type('받은 편지 검색', '없는 말');
    expect(await screen.findByText("'없는 말'에 맞는 편지가 없어요")).toBeInTheDocument();
    await type('받은 편지 검색', '');
    await act(() => new Promise((done) => setTimeout(done, SETTLED_MS)));
    searchResult = () => fail(500);
    await type('받은 편지 검색', '없는 말');

    expect(await screen.findByText('편지를 검색하지 못했어요')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '다시 검색' })).toBeInTheDocument();
  });

  it('검색으로만 찾은 편지를 여는 중에 보낸 사람을 차단하면 늦게 온 본문을 표시하지 않는다', async () => {
    const found = note(81, 7, '가람');
    let resolveDetail: (value: unknown) => void = () => undefined;
    searchResult = () => ok([found]);
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) =>
      path === '/api/notes/81'
        ? {
            json: () =>
              new Promise((done) => {
                resolveDetail = done;
              }),
          }
        : original?.(path, options),
    );
    mocks.post.mockImplementation(() => ok(null));
    renderLetterbox();
    await type('받은 편지 검색', '가람');
    await waitFor(() => expect(item(81)).toBeInTheDocument());
    fireEvent.click(item(81) as Element);
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/81', expect.anything()));

    fireEvent.contextMenu(item(81) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    searchResult = () => ok([]);
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    await waitFor(() => expect(item(81)).not.toBeInTheDocument());
    resolveDetail({ code: 200, message: '', data: found });
    await act(() => new Promise((done) => setTimeout(done, 50)));

    expect(screen.queryByText(found.content)).not.toBeInTheDocument();
  });
  it('검색어를 바꾼 뒤 같은 보낸 사람을 차단하면 이전 검색으로 연 편지의 늦은 본문을 표시하지 않는다', async () => {
    const first = note(81, 7, '가람');
    const second = note(82, 7, '가람');
    let resolveDetail: (value: unknown) => void = () => undefined;
    searchResult = (keyword) => ok(keyword === '가람' ? [first] : [second]);
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) =>
      path === '/api/notes/81'
        ? {
            json: () =>
              new Promise((done) => {
                resolveDetail = done;
              }),
          }
        : original?.(path, options),
    );
    mocks.post.mockImplementation(() => ok(null));
    renderLetterbox();
    await type('받은 편지 검색', '가람');
    await waitFor(() => expect(item(81)).toBeInTheDocument());
    fireEvent.click(item(81) as Element);
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/81', expect.anything()));
    await type('받은 편지 검색', '두 번째');
    await waitFor(() => expect(item(82)).toBeInTheDocument());

    fireEvent.contextMenu(item(82) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    searchResult = () => ok([]);
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    await waitFor(() => expect(item(82)).not.toBeInTheDocument());
    resolveDetail({ code: 200, message: '', data: first });
    await act(() => new Promise((done) => setTimeout(done, 50)));

    expect(screen.queryByText(first.content)).not.toBeInTheDocument();
  });

  it('차단 전에 시작한 검색 응답이 늦게 와도 차단한 상대의 편지를 표시하지 않는다', async () => {
    let resolveSearch: (value: unknown) => void = () => undefined;
    let blocked = false;
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) => {
      if (path !== '/api/notes/sent/search') return original?.(path, options);
      if (blocked) return ok([]);
      return {
        json: () =>
          new Promise((done) => {
            resolveSearch = done;
          }),
      };
    });
    mocks.post.mockImplementation(() => ok(null));
    renderLetterbox('?tab=sent');
    await type('보낸 편지 검색', '보낸');
    await waitFor(() => expect(searchesOf('/api/notes/sent/search')).toHaveLength(1));

    fireEvent.click(screen.getByRole('tab', { name: /받은 편지/ }));
    fireEvent.contextMenu(item(15) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    blocked = true;
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() =>
      expect(mocks.post).toHaveBeenCalledWith('/api/users/blocks', expect.anything()),
    );
    resolveSearch({ code: 200, message: '', data: [sentNote] });
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    await act(() => new Promise((done) => setTimeout(done, 50)));

    expect(item(25)).not.toBeInTheDocument();
  });
  it('검색으로 연 편지가 로딩 중일 때 다른 보낸 사람을 차단해도 그 편지는 계속 표시한다', async () => {
    const first = note(81, 7, '가람');
    const other = note(82, 9, '나무');
    let resolveDetail: (value: unknown) => void = () => undefined;
    searchResult = (keyword) => ok(keyword === '가람' ? [first] : [other]);
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) =>
      path === '/api/notes/81'
        ? {
            json: () =>
              new Promise((done) => {
                resolveDetail = done;
              }),
          }
        : original?.(path, options),
    );
    mocks.post.mockImplementation(() => ok(null));
    renderLetterbox();
    await type('받은 편지 검색', '가람');
    await waitFor(() => expect(item(81)).toBeInTheDocument());
    fireEvent.click(item(81) as Element);
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/81', expect.anything()));
    await type('받은 편지 검색', '나무');
    await waitFor(() => expect(item(82)).toBeInTheDocument());

    fireEvent.contextMenu(item(82) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    resolveDetail({ code: 200, message: '', data: first });

    expect(await screen.findByText(first.content)).toBeInTheDocument();
  });

  it.each([
    ['다른 보낸 사람을 차단하면 편지를 계속 표시한다', 7, true],
    ['같은 보낸 사람을 차단하면 본문이 도착한 뒤 편지를 닫는다', 9, false],
  ])('목록에 없는 편지를 불러오는 중에 %s', async (_, senderUserSeq, shown) => {
    const restored = note(81, senderUserSeq, '가람');
    let resolveDetail: (value: unknown) => void = () => undefined;
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) =>
      path === '/api/notes/81'
        ? {
            json: () =>
              new Promise((done) => {
                resolveDetail = done;
              }),
          }
        : original?.(path, options),
    );
    mocks.post.mockImplementation(() => ok(null));
    renderLetterbox('', 60_000, { tab: 'received', kind: 'received', code: '81', detail: false });
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/81', expect.anything()));
    await waitFor(() => expect(item(16)).toBeInTheDocument());

    fireEvent.contextMenu(item(16) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    expect(history.state).toMatchObject({ code: '81' });
    resolveDetail({ code: 200, message: '', data: restored });

    if (shown) {
      expect(await screen.findByText(restored.content)).toBeInTheDocument();
    } else {
      await waitFor(() => expect(history.state).not.toMatchObject({ code: '81' }));
      expect(screen.queryByText(restored.content)).not.toBeInTheDocument();
    }
  });

  it('차단 요청 중에 차단할 상대의 편지로 선택을 바꾸면 그 편지를 닫는다', async () => {
    const details: Record<string, (value: unknown) => void> = {};
    let finishBlock: (value: unknown) => void = () => undefined;
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) =>
      path === '/api/notes/81' || path === '/api/notes/16'
        ? {
            json: () =>
              new Promise((done) => {
                details[path] = done;
              }),
          }
        : original?.(path, options),
    );
    mocks.post.mockImplementation((path) =>
      path === '/api/users/blocks'
        ? new Promise((done) => {
            finishBlock = done;
          })
        : ok(null),
    );
    renderLetterbox('', 60_000, { tab: 'received', kind: 'received', code: '81', detail: false });
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/81', expect.anything()));
    await waitFor(() => expect(item(16)).toBeInTheDocument());
    fireEvent.contextMenu(item(16) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() =>
      expect(mocks.post).toHaveBeenCalledWith('/api/users/blocks', expect.anything()),
    );
    act(() => (dialog as HTMLDialogElement).close());
    fireEvent.pointerDown(item(16) as Element);
    fireEvent.pointerUp(item(16) as Element);
    fireEvent.click(item(16) as Element);
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/16', expect.anything()));
    expect(history.state).toMatchObject({ code: '16' });

    finishBlock(ok(null));
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    details['/api/notes/16']?.({ code: 200, message: '', data: jihoon });

    await waitFor(() => expect(history.state).not.toMatchObject({ code: '16' }));
    expect(screen.queryByText(jihoon.content)).not.toBeInTheDocument();
  });

  it('차단해서 닫힌 편지를 차단 해제 후 다시 열면 편지를 표시한다', async () => {
    const restored = note(81, 9, '가람');
    let resolveDetail: (value: unknown) => void = () => undefined;
    searchResult = () => ok([restored]);
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) =>
      path === '/api/notes/81'
        ? {
            json: () =>
              new Promise((done) => {
                resolveDetail = done;
              }),
          }
        : original?.(path, options),
    );
    mocks.post.mockImplementation(() => ok(null));
    renderLetterbox('', 60_000, { tab: 'received', kind: 'received', code: '81', detail: false });
    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/notes/81', expect.anything()));
    await waitFor(() => expect(item(16)).toBeInTheDocument());
    fireEvent.contextMenu(item(16) as Element);
    fireEvent.click(screen.getByRole('menuitem', { name: '차단' }));
    const dialog = document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement;
    fireEvent.click(within(dialog).getByRole('button', { name: '차단' }));
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    resolveDetail({ code: 200, message: '', data: restored });
    await waitFor(() => expect(history.state).not.toMatchObject({ code: '81' }));

    await type('받은 편지 검색', '가람');
    await waitFor(() => expect(item(81)).toBeInTheDocument());
    fireEvent.click(item(81) as Element);

    expect(await screen.findByText(restored.content)).toBeInTheDocument();
  });

  it('휴지통으로 옮기기 전에 시작한 검색 응답이 늦게 와도 옮긴 편지를 표시하지 않는다', async () => {
    let resolveSearch: (value: unknown) => void = () => undefined;
    let moved = false;
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path, options) => {
      if (path === '/api/notes/16') return ok(jihoon);
      if (path !== '/api/notes/received/search') return original?.(path, options);
      if (moved) return ok([]);
      return {
        json: () =>
          new Promise((done) => {
            resolveSearch = done;
          }),
      };
    });
    mocks.post.mockImplementation(() => ok(null));
    mocks.remove.mockImplementation(() => {
      moved = true;
      return ok(null);
    });
    renderLetterbox();
    await waitFor(() => expect(item(16)).toBeInTheDocument());
    fireEvent.click(item(16) as Element);
    expect(await screen.findByText(jihoon.content)).toBeInTheDocument();
    await type('받은 편지 검색', '지훈');
    await waitFor(() => expect(searchesOf('/api/notes/received/search')).toHaveLength(1));

    fireEvent.click(screen.getByRole('button', { name: '더보기' }));
    fireEvent.click(screen.getByRole('menuitem', { name: '삭제' }));
    await waitFor(() => expect(mocks.remove).toHaveBeenCalled());
    resolveSearch({ code: 200, message: '', data: [jihoon] });
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalled());
    await act(() => new Promise((done) => setTimeout(done, 50)));

    expect(item(16)).not.toBeInTheDocument();
  });
});
