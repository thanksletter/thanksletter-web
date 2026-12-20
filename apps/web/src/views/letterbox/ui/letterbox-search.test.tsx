import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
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
const pending = () => ({ json: () => new Promise(() => undefined) });

function renderLetterbox(search = '') {
  history.replaceState(null, '', `${routes.letterbox}${search}`);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 60_000 } },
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
});
