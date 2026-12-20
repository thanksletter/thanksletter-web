import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { LetterboxPage } from './letterbox-page';

const mocks = vi.hoisted(() => ({
  get: vi.fn<(path: string) => unknown>(),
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

let inbox: (typeof minseo)[];
let outbox: (typeof sentNote)[];
let details: Record<string, () => unknown>;

const openedState = { tab: 'received', kind: 'received', code: '15', detail: false };

function renderLetterbox(state: object | null = null, search = '') {
  history.replaceState(state, '', `${routes.letterbox}${search}`);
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
const reader = () => within(screen.getByRole('region', { name: '편지 내용' }));
const visit = (state: object) => {
  act(() => {
    history.replaceState(state, '');
    window.dispatchEvent(new PopStateEvent('popstate', { state }));
  });
};
const callsOf = (path: string) => mocks.get.mock.calls.filter(([called]) => called === path).length;

describe('편지함', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    saveUser('지민', 3);
    inbox = [jihoon, minseo];
    outbox = [sentNote];
    details = {
      '/api/notes/15': () => ok(minseo),
      '/api/notes/16': () => ok(jihoon),
    };
    mocks.get.mockImplementation((path) => {
      if (path === '/api/notes/received') return ok(inbox);
      if (path === '/api/notes/received/unread/count') return ok({ unreadCount: 0 });
      if (path === '/api/notes/sent') return ok(outbox);
      if (path === '/api/notes/trash') return ok([]);
      return details[path]?.() ?? fail(404);
    });
    mocks.post.mockImplementation(() => ok(null));
  });
  afterEach(cleanup);

  it('열 수 없는 편지가 방문 기록에 남아 있으면 목록을 유지하고 기록을 비운 후 안내한다', async () => {
    details['/api/notes/15'] = () => fail(404);
    renderLetterbox(openedState);

    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalledWith('열 수 없는 편지예요.'));
    expect(item(16)).toBeInTheDocument();
    expect(history.state).toEqual({ tab: 'received' });
    expect(reader().getByText('읽을 편지를 선택해 주세요')).toBeInTheDocument();

    fireEvent.click(item(16) as Element);
    expect(await screen.findByText(jihoon.content)).toBeInTheDocument();
  });

  it('상세 화면으로 이동한 기록의 편지가 없어지면 목록 기록으로 돌아간다', async () => {
    details['/api/notes/15'] = () => fail(404);
    history.replaceState({ tab: 'received' }, '', routes.letterbox);
    history.pushState(null, '', routes.letterbox);
    const back = vi.spyOn(history, 'back');
    renderLetterbox({ ...openedState, detail: true });

    await waitFor(() => expect(back).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(history.state).toEqual({ tab: 'received' }));
    expect(item(16)).toBeInTheDocument();
  });

  it('상세 조회가 실패하면 목록을 유지하고 상세 영역에서 다시 시도한다', async () => {
    details['/api/notes/15'] = () => fail(500);
    renderLetterbox(openedState);

    expect(await screen.findByText('편지를 불러오지 못했어요')).toBeVisible();
    expect(item(16)).toBeInTheDocument();
    expect(history.state).toMatchObject({ code: '15' });

    details['/api/notes/15'] = () => ok(minseo);
    fireEvent.click(reader().getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText(minseo.content)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('신고한 편지는 목록에서 제외하고 안 읽은 개수를 다시 조회하며 신고 완료 안내를 유지한다', async () => {
    renderLetterbox(openedState);
    await screen.findByText(minseo.content);
    const before = callsOf('/api/notes/received/unread/count');
    const trashBefore = callsOf('/api/notes/trash');
    mocks.post.mockImplementation((path) => {
      if (path === '/api/notes/15/reports') {
        inbox = [jihoon];
        details['/api/notes/15'] = () => fail(404);
      }
      return ok(null);
    });

    fireEvent.click(screen.getByRole('button', { name: '더보기' }));
    fireEvent.click(reader().getByRole('menuitem', { name: '신고' }));
    const dialog = within(document.querySelector('dialog[data-name="report"]') as HTMLElement);
    fireEvent.click(dialog.getByLabelText('스팸이에요'));
    fireEvent.click(dialog.getByRole('button', { name: '신고' }));

    await waitFor(() => expect(item(15)).not.toBeInTheDocument());
    expect(callsOf('/api/notes/received/unread/count')).toBeGreaterThan(before);
    expect(callsOf('/api/notes/trash')).toBeGreaterThan(trashBefore);
    expect(reader().getByText('신고가 접수됐어요. 운영팀이 확인할게요.')).toBeInTheDocument();
  });

  it('차단하면 휴지통으로 옮기지 않고 편지를 숨기며 열려 있던 그 회원의 편지를 닫는다', async () => {
    renderLetterbox(openedState);
    await screen.findByText(minseo.content);
    mocks.post.mockImplementation((path) => {
      if (path === '/api/users/blocks') {
        inbox = [jihoon];
        outbox = [];
        details['/api/notes/15'] = () => fail(404);
      }
      return ok(null);
    });

    fireEvent.contextMenu(item(15) as Element);
    fireEvent.click(
      within(screen.getByRole('menu', { name: '민서 님의 편지' })).getByRole('menuitem', {
        name: '차단',
      }),
    );
    const dialog = within(
      document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement,
    );
    fireEvent.click(dialog.getByRole('button', { name: '차단' }));

    await waitFor(() =>
      expect(mocks.toast.show).toHaveBeenCalledWith(
        '민서 님을 차단했어요. 차단을 해제하면 편지가 다시 보여요.',
      ),
    );
    expect(item(15)).not.toBeInTheDocument();
    expect(item(25)).not.toBeInTheDocument();
    expect(screen.queryByText(minseo.content)).not.toBeInTheDocument();
    expect(history.state).toEqual({ tab: 'received' });
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(mocks.toast.show).toHaveBeenCalledTimes(1);
  });

  it('신고한 편지를 방문 기록에서 다시 열면 기록을 비우고 안내한다', async () => {
    renderLetterbox();
    await waitFor(() => expect(item(15)).toBeInTheDocument());
    fireEvent.click(item(15) as Element);
    await screen.findByText(minseo.content);
    const opened = history.state as object;
    mocks.post.mockImplementation((path) => {
      if (path === '/api/notes/15/reports') {
        inbox = [jihoon];
        details['/api/notes/15'] = () => fail(404);
      }
      return ok(null);
    });
    fireEvent.click(screen.getByRole('button', { name: '더보기' }));
    fireEvent.click(reader().getByRole('menuitem', { name: '신고' }));
    const dialog = within(document.querySelector('dialog[data-name="report"]') as HTMLElement);
    fireEvent.click(dialog.getByLabelText('스팸이에요'));
    fireEvent.click(dialog.getByRole('button', { name: '신고' }));
    await reader().findByText('신고가 접수됐어요. 운영팀이 확인할게요.');

    visit({ tab: 'received' });
    visit(opened);

    expect(screen.queryByText(minseo.content)).not.toBeInTheDocument();
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalledWith('열 수 없는 편지예요.'));
    await waitFor(() => expect(screen.queryByText(minseo.content)).not.toBeInTheDocument());
  });

  it('차단하기 전에 조회한 보낸 편지를 방문 기록에서 다시 열지 않는다', async () => {
    details['/api/notes/sent/25'] = () =>
      ok({ ...sentNote, content: '보낸 편지 전체', signature: '지민', photos: [] });
    renderLetterbox(null, '?tab=sent');
    await screen.findByText(sentNote.preview);
    fireEvent.click(item(25) as Element);
    await waitFor(() => expect(callsOf('/api/notes/sent/25')).toBe(1));
    await reader().findByText(/보낸 편지 전체/);
    const opened = history.state as object;
    visit({ tab: 'received' });
    mocks.post.mockImplementation((path) => {
      if (path === '/api/users/blocks') {
        inbox = [jihoon];
        outbox = [];
        details['/api/notes/sent/25'] = () => fail(404);
      }
      return ok(null);
    });
    fireEvent.contextMenu(item(15) as Element);
    fireEvent.click(
      within(screen.getByRole('menu', { name: '민서 님의 편지' })).getByRole('menuitem', {
        name: '차단',
      }),
    );
    const dialog = within(
      document.querySelector('dialog[data-name="item-confirm"]') as HTMLElement,
    );
    fireEvent.click(dialog.getByRole('button', { name: '차단' }));
    await waitFor(() => expect(item(15)).not.toBeInTheDocument());
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalledTimes(1));

    visit(opened);

    expect(screen.queryByText(/보낸 편지 전체/)).not.toBeInTheDocument();
    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalledWith('열 수 없는 편지예요.'));
    expect(callsOf('/api/notes/sent/25')).toBe(2);
  });

  it('보낸 편지가 없으면 안내와 편지 쓰기 버튼을 제공한다', async () => {
    outbox = [];
    renderLetterbox(null, '?tab=sent');

    expect(await screen.findByText('보낸 편지가 없어요')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: '편지 쓰기' }));
    expect(mocks.router.push).toHaveBeenCalledWith(routes.write);
  });

  it('보낸 편지를 불러오는 중이거나 보낸 편지가 있으면 빈 안내를 표시하지 않는다', async () => {
    let resolve: (value: unknown) => void = () => undefined;
    const pending = new Promise((done) => {
      resolve = done;
    });
    const original = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path) =>
      path === '/api/notes/sent' ? { json: () => pending } : original?.(path),
    );
    renderLetterbox(null, '?tab=sent');

    await waitFor(() => expect(callsOf('/api/notes/sent')).toBe(1));
    expect(screen.queryByText('보낸 편지가 없어요')).not.toBeInTheDocument();
    resolve({ code: 200, message: '', data: outbox });

    await screen.findByText(sentNote.preview);
    expect(screen.getByText('보낸 편지가 없어요')).not.toBeVisible();
  });

  it('검색 안내와 결과 없음 문구에 실제 검색 범위를 표시한다', async () => {
    renderLetterbox();

    const search = await screen.findByRole('searchbox', { name: '받은 편지 검색' });
    expect(search).toHaveAttribute('placeholder', '이름이나 편지 앞부분으로 찾기');
    fireEvent.change(search, { target: { value: '없는 말' } });
    expect(
      screen.getByText("이름과 편지 앞부분에서 '없는 말' 검색 결과가 없어요"),
    ).toBeInTheDocument();
  });
});
