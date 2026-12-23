import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { DEFAULT_ERROR_MESSAGE } from '@thanksletter/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { handOffDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';
import { GUEST_NOTE_TEXT } from '@/features/send-letter';
import { DRAFT_PARAM, routes } from '@/shared/config/routes';
import { DRAFTS_TEXT, DraftsPage } from '@/views/drafts';
import { LetterboxPage, TrashPage } from '@/views/letterbox';
import { WRITE_TEXT, WritePage } from '@/views/write';

const mocks = vi.hoisted(() => {
  const get = vi.fn<(path: string) => ReturnType<typeof response> | undefined>();
  const post = vi.fn<(path: string, init?: { json?: unknown }) => ReturnType<typeof response>>();
  const put = vi.fn();
  const remove = vi.fn();
  return {
    get,
    post,
    put,
    remove,
    router: { push: vi.fn(), replace: vi.fn() },
    toast: { show: vi.fn(), hide: vi.fn() },
    routedSearch: null as string | null,
  };
});

vi.mock('@/shared/api/api-client', () => ({
  http: { get: mocks.get, post: mocks.post, put: mocks.put, delete: mocks.remove },
}));
vi.mock('next/navigation', () => ({
  useRouter: () => mocks.router,
  usePathname: () => location.pathname,
  useSearchParams: () => new URLSearchParams(mocks.routedSearch ?? location.search),
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));

// jsdom has the dialog element but does not implement its modal methods.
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
const friend = { friendSeq: 71, userSeq: 8, nickname: '테스트 친구' };
const received = {
  noteSeq: 15,
  senderUserSeq: friend.userSeq,
  senderNickname: friend.nickname,
  preview: '받은 쪽지 일부',
  content: '받은 쪽지 전체',
  signature: '친구',
  receivedAt: date,
  status: 'NEW',
  hasPhoto: false,
  photos: [],
};
const photo = { fileId: 'restored-file', url: 'https://photo.test/1' };
const serverDraft = {
  draftId: 'test-draft',
  recipientUserSeq: friend.userSeq,
  recipientNickname: friend.nickname,
  content: '저장한 본문',
  signature: '저장한 서명',
  photos: [photo],
  savedAt: date,
};
const draftEntry: {
  draftId: string;
  recipientUserSeq: number | null;
  recipientNickname: string | null;
  preview: string;
  savedAt: string;
} = {
  draftId: serverDraft.draftId,
  recipientUserSeq: friend.userSeq,
  recipientNickname: friend.nickname,
  preview: '저장한 본문 일부',
  savedAt: date,
};
const trashItem = { ...received, trashedAt: date, permanentDeleteAt: '2027-01-04T11:00:00Z' };
const sent = {
  noteSeq: 25,
  recipientUserSeq: friend.userSeq,
  recipientNickname: friend.nickname,
  preview: '보낸 쪽지 일부',
  sentAt: date,
  readAt: date,
};
const response = (data: unknown) => ({
  json: () => Promise.resolve({ code: 200, message: '', data }),
});

let draft: typeof serverDraft | null;
let drafts: (typeof draftEntry)[];
const draftPath = `/api/notes/drafts/${serverDraft.draftId}`;
const continuePath = `${routes.write}?${DRAFT_PARAM}=${serverDraft.draftId}`;
let inbox: (typeof received)[];
let trash: (typeof trashItem)[];
const upload = vi.fn();

function renderPage(
  page: React.ReactElement,
  path: string,
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
) {
  history.replaceState(null, '', path);
  return render(<QueryClientProvider client={client}>{page}</QueryClientProvider>);
}

function deferredResponse() {
  let resolve: (data: unknown) => void = () => undefined;
  const promise = new Promise<{ code: number; message: string; data: unknown }>((done) => {
    resolve = (data) => done({ code: 200, message: '', data });
  });
  return { resolve, request: { json: () => promise } };
}

function failDraftFetchOnce() {
  const originalGet = mocks.get.getMockImplementation();
  let failures = 0;
  mocks.get.mockImplementation((path: string) => {
    if (path === draftPath && failures++ === 0) throw new Error('offline');
    return originalGet?.(path);
  });
}

function draftFetchCount() {
  return mocks.get.mock.calls.filter(([path]) => path === draftPath).length;
}

function element(selector: string, parent: ParentNode = document) {
  const result = parent.querySelector<HTMLElement>(selector);
  if (!result) throw new Error(`Missing element: ${selector}`);
  return result;
}

function lastButton(parent: ParentNode) {
  const button = [...parent.querySelectorAll('button')].at(-1);
  if (!button) throw new Error('Missing confirmation button');
  return button;
}

function sentPayload() {
  return mocks.post.mock.calls.find(([path]) => path === '/api/notes')?.[1]?.json;
}

function confirmSend() {
  fireEvent.click(lastButton(element('dialog[aria-labelledby="confirm-title"][open]')));
}

function sendComposer() {
  fireEvent.click(screen.getByRole('button', { name: WRITE_TEXT.done }));
  confirmSend();
}

async function writeBodyAndGoNext(body: string) {
  fireEvent.change(await screen.findByLabelText(/고마웠나요/), { target: { value: body } });
  fireEvent.click(screen.getByRole('button', { name: WRITE_TEXT.next }));
}

const draftPutPath = '/api/notes/draft';
const leaveDialog = 'dialog[aria-labelledby="leave-title"][open]';

function clickBack() {
  fireEvent.click(element('button[class*="appTopbarBack"]'));
}

async function typeBody(body: string) {
  fireEvent.change(await screen.findByLabelText(/고마웠나요/), { target: { value: body } });
}

describe('웹 쪽지 흐름', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    saveUser('테스트 작성자', 3);
    vi.stubGlobal('fetch', upload);
    mocks.routedSearch = null;
    draft = null;
    drafts = [draftEntry];
    inbox = [received];
    trash = [];
    mocks.get.mockImplementation((path: string) => {
      switch (path) {
        case '/api/friends':
          return response([friend]);
        case draftPath:
          return response(draft);
        case '/api/notes/drafts':
          return response(drafts);
        case '/api/notes/received':
          return response(inbox);
        case '/api/notes/sent':
          return response([sent]);
        case '/api/notes/trash':
          return response(trash);
        case '/api/guest-notes/sent':
          return response([]);
        case '/api/notes/15':
          return response(received);
        default:
          throw new Error(`Unexpected GET ${path}`);
      }
    });
    mocks.post.mockImplementation((path: string) => {
      if (path === '/api/notes/trash/restore') {
        inbox = [received];
        trash = [];
      }
      return response({ noteSeq: 25 });
    });
    mocks.remove.mockImplementation((path: string) => {
      if (path === '/api/notes/received') {
        inbox = [];
        trash = [trashItem];
      }
      if (path === '/api/notes/trash/all') trash = [];
      return response(null);
    });
    mocks.put.mockReturnValue(response(null));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('친구 목록이 실패하면 예시 친구 대신 재시도를 제공한다', async () => {
    const originalGet = mocks.get.getMockImplementation();
    let failures = 0;
    mocks.get.mockImplementation((path: string) => {
      if (path === '/api/friends' && failures++ === 0) throw new Error('offline');
      return originalGet?.(path);
    });
    renderPage(<WritePage />, routes.write);
    await writeBodyAndGoNext('본문');

    const failure = await screen.findByRole('alert');
    expect(failure).toHaveTextContent(WRITE_TEXT.recipientsFailed);
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: WRITE_TEXT.retry }));

    expect(await screen.findByRole('option', { name: new RegExp(friend.nickname) })).toBeVisible();
  });

  it('친구 목록이 비어 있으면 검색창 없이 안내 문구를 보여 주고 링크 만들기 창을 연다', async () => {
    const originalGet = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path: string) =>
      path === '/api/friends' ? response([]) : originalGet?.(path),
    );
    renderPage(<WritePage />, routes.write);
    await writeBodyAndGoNext('본문');

    expect(await screen.findByText(WRITE_TEXT.friendsEmpty)).toBeVisible();
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByRole('heading', { name: WRITE_TEXT.friendsTitle })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.chooseLink }));

    expect(screen.getByRole('dialog', { name: GUEST_NOTE_TEXT.linkDialogTitle })).toBeVisible();
  });

  it('친구 목록 요청이 실패해도 링크 만들기 창을 연다', async () => {
    const originalGet = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path: string) => {
      if (path === '/api/friends') throw new Error('offline');
      return originalGet?.(path);
    });
    renderPage(<WritePage />, routes.write);
    await writeBodyAndGoNext('본문');

    expect(await screen.findByRole('alert')).toHaveTextContent(WRITE_TEXT.recipientsFailed);
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.chooseLink }));

    expect(screen.getByRole('dialog', { name: GUEST_NOTE_TEXT.linkDialogTitle })).toBeVisible();
  });

  it('편지 쓰기에 들어오면 받는 사람 단계 전에 친구 목록을 조회한다', async () => {
    renderPage(<WritePage />, routes.write);

    await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('/api/friends', expect.anything()));
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('친구 목록을 불러오는 동안 검색창 없이 친구 제목과 스켈레톤을 보여 준다', async () => {
    const friends = deferredResponse();
    const originalGet = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((path: string) =>
      path === '/api/friends' ? friends.request : originalGet?.(path),
    );
    renderPage(<WritePage />, routes.write);
    await writeBodyAndGoNext('본문');

    expect(await screen.findByRole('status')).toHaveTextContent(WRITE_TEXT.recipientsLoading);
    expect(screen.getByRole('heading', { name: WRITE_TEXT.friendsTitle })).toBeVisible();
    expect(screen.queryByRole('searchbox')).toBeNull();
    act(() => friends.resolve([friend]));

    expect(await screen.findByRole('option', { name: new RegExp(friend.nickname) })).toBeVisible();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('임시 저장을 불러오는 동안 스켈레톤 상태를 보여 주고 불러오면 서버 본문을 보여 준다', async () => {
    const pendingDraft = deferredResponse();
    mocks.get.mockImplementation((path: string) =>
      path === draftPath ? pendingDraft.request : undefined,
    );
    renderPage(<WritePage />, continuePath);

    expect(await screen.findByRole('status')).toHaveTextContent(WRITE_TEXT.draftLoading);
    expect(screen.queryByLabelText(/고마웠나요/)).toBeNull();
    act(() => pendingDraft.resolve(serverDraft));

    expect(await screen.findByDisplayValue(serverDraft.content)).toBeVisible();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('임시 저장 조회가 실패하면 다시 시도로 불러온다', async () => {
    draft = serverDraft;
    failDraftFetchOnce();
    renderPage(<WritePage />, continuePath);

    expect(await screen.findByRole('alert')).toHaveTextContent(WRITE_TEXT.draftFailed);
    fireEvent.click(screen.getByRole('button', { name: WRITE_TEXT.retry }));

    expect(await screen.findByDisplayValue(serverDraft.content)).toBeVisible();
  });

  it('주소가 바뀌기 전에 화면을 그려도 라우터의 주소로 고른 임시 저장을 불러온다', async () => {
    draft = serverDraft;
    mocks.routedSearch = `${DRAFT_PARAM}=${serverDraft.draftId}`;
    renderPage(<WritePage />, routes.drafts);

    expect(await screen.findByDisplayValue(serverDraft.content)).toBeVisible();
    expect(draftFetchCount()).toBe(1);
  });

  it('다른 화면에서 넘겨받은 임시 저장이면 서버 임시 저장을 조회하지 않는다', async () => {
    handOffDraft({ recipient: null, body: '넘겨받은 본문' });
    renderPage(<WritePage />, routes.write);

    expect(await screen.findByDisplayValue('넘겨받은 본문')).toBeVisible();
    expect(draftFetchCount()).toBe(0);
  });

  it('임시 저장을 고르지 않고 열면 새 편지로 시작하고 임시 저장을 조회하지 않는다', async () => {
    draft = serverDraft;
    renderPage(<WritePage />, routes.write);

    expect(await screen.findByLabelText(/고마웠나요/)).toHaveValue('');
    expect(draftFetchCount()).toBe(0);
  });

  it('서버에서 선택한 친구의 사용자 번호로 쪽지를 보낸다', async () => {
    renderPage(<WritePage />, routes.write);
    await writeBodyAndGoNext('새 본문');

    const contact = await screen.findByRole('option', { name: new RegExp(friend.nickname) });
    fireEvent.click(contact);
    confirmSend();

    await waitFor(() =>
      expect(sentPayload()).toMatchObject({
        recipientUserSeq: friend.userSeq,
        content: '새 본문',
        fileIds: [],
      }),
    );
  });

  it('받는 사람 없이 쓴 쪽지는 비밀번호를 정해 링크로 보내고 링크와 비밀번호를 보여 준다', async () => {
    const guest = { guestNoteSeq: 9, linkToken: 'guest-token', expiresAt: '2027-01-04T11:00:00Z' };
    mocks.post.mockImplementation((path: string) =>
      response(path === '/api/guest-notes' ? guest : { noteSeq: 25 }),
    );
    renderPage(<WritePage />, routes.write);

    await writeBodyAndGoNext('링크로 보낼 본문');
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.chooseLink }));
    const passwordDialog = screen.getByRole('dialog', { name: GUEST_NOTE_TEXT.linkDialogTitle });
    const create = within(passwordDialog).getByRole('button', { name: GUEST_NOTE_TEXT.createLink });
    expect(create).toBeEnabled();
    fireEvent.click(
      within(passwordDialog).getByRole('switch', { name: GUEST_NOTE_TEXT.usePassword }),
    );
    expect(create).toBeDisabled();
    fireEvent.change(within(passwordDialog).getByLabelText(GUEST_NOTE_TEXT.passwordLabel), {
      target: { value: 'pass1234' },
    });
    fireEvent.click(create);

    const link = `${location.origin}${routes.guestNote}?token=${guest.linkToken}`;
    expect(await screen.findByText(link)).toBeVisible();
    expect(screen.getByText('pass1234')).toBeVisible();
    const share = vi.fn<(data: ShareData) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.share }));
    expect(share).toHaveBeenCalledWith({ title: GUEST_NOTE_TEXT.shareTitle, url: link });
    expect(JSON.stringify(share.mock.calls)).not.toContain('pass1234');
    Reflect.deleteProperty(navigator, 'share');
    expect(mocks.post).toHaveBeenCalledWith('/api/guest-notes', {
      json: {
        content: '링크로 보낼 본문',
        signature: '테스트 작성자',
        password: 'pass1234',
        fileIds: [],
        draftId: expect.any(String) as unknown,
      },
    });
    expect(sentPayload()).toBeUndefined();
  });

  it('비밀번호를 켜지 않고 링크를 만들면 비밀번호 없이 보내고 결과에 링크만 보여 준다', async () => {
    const guest = { guestNoteSeq: 9, linkToken: 'guest-token', expiresAt: '2027-01-04T11:00:00Z' };
    mocks.post.mockImplementation((path: string) =>
      response(path === '/api/guest-notes' ? guest : { noteSeq: 25 }),
    );
    renderPage(<WritePage />, routes.write);

    await writeBodyAndGoNext('링크로 보낼 본문');
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.chooseLink }));
    const dialog = screen.getByRole('dialog', { name: GUEST_NOTE_TEXT.linkDialogTitle });
    expect(within(dialog).getByText(GUEST_NOTE_TEXT.openToAll)).toBeVisible();
    fireEvent.click(within(dialog).getByRole('button', { name: GUEST_NOTE_TEXT.createLink }));

    expect(await screen.findByText(GUEST_NOTE_TEXT.resultNote)).toBeVisible();
    expect(screen.queryByRole('button', { name: GUEST_NOTE_TEXT.copyPassword })).toBeNull();
    expect(mocks.post).toHaveBeenCalledWith('/api/guest-notes', {
      json: expect.objectContaining({ password: null }) as unknown,
    });
  });

  it('본문을 먼저 쓰고 다음을 누르면 받는 사람을 고르는 단계로 넘어간다', async () => {
    renderPage(<WritePage />, routes.write);

    expect(await screen.findByLabelText(/고마웠나요/)).toBeVisible();
    expect(screen.queryByRole('heading', { name: WRITE_TEXT.recipientTitle })).toBeNull();
    await writeBodyAndGoNext('먼저 쓴 본문');

    expect(screen.getByRole('heading', { name: WRITE_TEXT.recipientTitle })).toBeVisible();
    expect(await screen.findByRole('option', { name: new RegExp(friend.nickname) })).toBeVisible();
    expect(screen.queryByLabelText(/고마웠나요/)).toBeNull();
    expect(mocks.post).not.toHaveBeenCalledWith('/api/guest-notes', expect.anything());
  });

  it('받는 사람을 고르고 보내기 확인을 취소한 뒤 본문 단계로 돌아가면 다음 버튼이 다시 보인다', async () => {
    renderPage(<WritePage />, routes.write);
    await writeBodyAndGoNext('돌아갈 본문');
    fireEvent.click(await screen.findByRole('option', { name: new RegExp(friend.nickname) }));
    const dialog = element('dialog[aria-labelledby="confirm-title"][open]');

    fireEvent(dialog, new Event('close'));
    act(() => history.back());

    expect(await screen.findByRole('button', { name: WRITE_TEXT.next })).toBeVisible();
    expect(screen.queryByRole('button', { name: WRITE_TEXT.done })).toBeNull();
  });

  it('받는 사람이 정해져 있으면 작성 완료에서 받는 사람 단계 없이 보내기 확인 창이 열린다', async () => {
    draft = serverDraft;
    renderPage(<WritePage />, continuePath);

    await screen.findByDisplayValue(serverDraft.content);
    fireEvent.click(screen.getByRole('button', { name: WRITE_TEXT.done }));

    expect(element('dialog[aria-labelledby="confirm-title"][open]')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: WRITE_TEXT.recipientTitle })).toBeNull();
  });

  it('링크 쪽지를 만들지 못하면 서버가 알려 준 문구를 보여 주고 결과 화면으로 넘어가지 않는다', async () => {
    mocks.post.mockImplementation((path: string) => {
      if (path === '/api/guest-notes') throw new Error('서버가 알려 준 문구');
      return response({ noteSeq: 25 });
    });
    renderPage(<WritePage />, routes.write);

    await writeBodyAndGoNext('본문');
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.chooseLink }));
    const passwordDialog = screen.getByRole('dialog', { name: GUEST_NOTE_TEXT.linkDialogTitle });
    fireEvent.click(
      within(passwordDialog).getByRole('switch', { name: GUEST_NOTE_TEXT.usePassword }),
    );
    fireEvent.change(within(passwordDialog).getByLabelText(GUEST_NOTE_TEXT.passwordLabel), {
      target: { value: 'pass1234' },
    });
    fireEvent.click(
      within(passwordDialog).getByRole('button', { name: GUEST_NOTE_TEXT.createLink }),
    );

    expect(await within(passwordDialog).findByRole('alert')).toHaveTextContent(
      '서버가 알려 준 문구',
    );
    expect(screen.getByRole('heading', { name: WRITE_TEXT.recipientTitle })).toBeVisible();
  });

  it('직접 연 작성 화면에서 임시 저장 사진을 재업로드 없이 보낸다', async () => {
    draft = serverDraft;
    renderPage(<WritePage />, continuePath);

    await screen.findByDisplayValue(serverDraft.content);
    sendComposer();

    await waitFor(() =>
      expect(mocks.post).toHaveBeenCalledWith('/api/notes', {
        json: {
          recipientUserSeq: friend.userSeq,
          content: serverDraft.content,
          signature: serverDraft.signature,
          draftId: serverDraft.draftId,
          fileIds: [photo.fileId],
        },
      }),
    );
    expect(upload).not.toHaveBeenCalled();
    expect(mocks.post).not.toHaveBeenCalledWith('/api/notes/photos/upload-urls', expect.anything());
  });

  it('받은 편지를 열고 기타 신고를 제출한 뒤 원래 보낸 사람에게 답장한다', async () => {
    const box = renderPage(<LetterboxPage />, routes.letterbox);
    await screen.findByText(received.preview);
    fireEvent.click(element('button[data-code="15"]'));
    await screen.findByText(received.content);

    await waitFor(() => expect(mocks.post).toHaveBeenCalledWith('/api/notes/15/read'));
    const menu = element('button[class*="giftMore"]');
    fireEvent.click(menu);
    const report = [
      ...element('[class*="inboxLetterMenu"]').querySelectorAll('[role="menuitem"]'),
    ].at(-1);
    if (!report) throw new Error('Missing report menu item');
    fireEvent.click(report);
    const dialog = element('dialog[data-name="report"][open]');
    fireEvent.click(element('input[value="etc"]', dialog));
    const confirm = lastButton(dialog);
    expect(confirm).toBeDisabled();
    fireEvent.change(element('textarea', dialog), { target: { value: '  신고 상세 🙂  ' } });
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(mocks.post).toHaveBeenCalledWith('/api/notes/15/reports', {
        json: { reasonCode: 'ETC', detail: '신고 상세 🙂' },
      }),
    );

    fireEvent.click(element('button[class*="inboxActionBtn"]'));
    expect(mocks.router.push).toHaveBeenCalledWith(routes.write);
    box.unmount();
    renderPage(<WritePage />, routes.write);
    fireEvent.change(await screen.findByLabelText(/고마웠나요/), {
      target: { value: '답장 본문' },
    });
    sendComposer();

    await waitFor(() =>
      expect(sentPayload()).toMatchObject({
        recipientUserSeq: received.senderUserSeq,
        content: '답장 본문',
      }),
    );
  });

  it('신고 제출 중에는 Esc로 닫히지 않고 실패 문구를 신고 창 안에 표시한다', async () => {
    let failReport = () => undefined as void;
    mocks.post.mockImplementation((path: string) => {
      if (path !== '/api/notes/15/reports') return response({ noteSeq: 25 });
      return new Promise((_, reject) => {
        failReport = () => reject(new Error('신고 실패'));
      }) as unknown as ReturnType<typeof response>;
    });
    renderPage(<LetterboxPage />, routes.letterbox);
    await screen.findByText(received.preview);
    fireEvent.click(element('button[data-code="15"]'));
    await screen.findByText(received.content);
    const openReport = () => {
      fireEvent.click(element('button[class*="giftMore"]'));
      const item = [
        ...element('[class*="inboxLetterMenu"]').querySelectorAll('[role="menuitem"]'),
      ].at(-1);
      if (!item) throw new Error('Missing report menu item');
      fireEvent.click(item);
      return element('dialog[data-name="report"][open]');
    };

    const dialog = openReport();
    fireEvent.click(element('input[value="spam"]', dialog));
    fireEvent.click(lastButton(dialog));
    await waitFor(() => expect(lastButton(dialog)).toBeDisabled());
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);

    failReport();
    const alert = await within(dialog).findByRole('alert');
    expect(alert).toHaveTextContent(DEFAULT_ERROR_MESSAGE);
    expect(screen.getAllByText(DEFAULT_ERROR_MESSAGE)).toHaveLength(1);

    fireEvent.click(lastButton(dialog));
    await waitFor(() => expect(alert).not.toBeVisible());
    failReport();
    await waitFor(() => expect(alert).toBeVisible());

    const closing = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(closing);
    expect(closing.defaultPrevented).toBe(false);
    fireEvent(dialog, new Event('close'));
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    expect(openReport()).toBe(dialog);
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
  });

  it('받은 편지를 휴지통으로 옮기고 복원하며 전체 삭제는 확인 후 요청한다', async () => {
    const box = renderPage(<LetterboxPage />, routes.letterbox);
    await screen.findByText(received.preview);
    fireEvent.click(element('button[data-code="15"]'));
    await screen.findByText(received.content);
    fireEvent.click(element('button[class*="giftMore"]'));
    fireEvent.click(element('[class*="inboxLetterMenu"] [role="menuitem"]'));
    await waitFor(() =>
      expect(mocks.remove).toHaveBeenCalledWith('/api/notes/received', {
        json: { noteSeqs: [received.noteSeq] },
      }),
    );
    box.unmount();

    const page = renderPage(<TrashPage />, routes.trash);
    await screen.findByText(trashItem.preview);
    fireEvent.click(element('[class*="trashActions"] button'));
    await waitFor(() =>
      expect(mocks.post).toHaveBeenCalledWith('/api/notes/trash/restore', {
        json: { noteSeqs: [trashItem.noteSeq] },
      }),
    );
    await waitFor(() => expect(screen.queryByText(trashItem.preview)).not.toBeInTheDocument());

    page.unmount();
    trash = [trashItem];
    renderPage(<TrashPage />, routes.trash);
    await screen.findByText(trashItem.preview);
    fireEvent.click(element('button[class*="trashClear"]'));
    expect(mocks.remove).not.toHaveBeenCalledWith('/api/notes/trash/all');
    fireEvent.click(lastButton(element('dialog[data-name="purge"][open]')));
    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith('/api/notes/trash/all'));
    await waitFor(() => expect(screen.queryByText(trashItem.preview)).not.toBeInTheDocument());
  });

  it('임시 저장 목록에 받는 사람과 미리 보기와 삭제 예정일을 보여 주고 누르면 이어 쓴다', async () => {
    renderPage(<DraftsPage />, routes.drafts);

    const link = await screen.findByRole('link', {
      name: DRAFTS_TEXT.continueLabel(friend.nickname),
    });

    expect(link).toHaveTextContent(draftEntry.preview);
    expect(link).toHaveTextContent(
      DRAFTS_TEXT.removeOn(new Date('2027-03-05T11:00:00Z').toLocaleDateString('ko-KR')),
    );
    expect(link).toHaveAttribute('href', continuePath);
  });

  it('받는 사람과 내용이 없는 임시 저장은 대신할 문구를 보여 준다', async () => {
    drafts = [{ ...draftEntry, recipientUserSeq: null, recipientNickname: null, preview: '' }];
    renderPage(<DraftsPage />, routes.drafts);

    const link = await screen.findByRole('link', {
      name: DRAFTS_TEXT.continueLabel(DRAFTS_TEXT.noRecipient),
    });

    expect(link).toHaveTextContent(DRAFTS_TEXT.noPreview);
  });

  it('임시 저장이 없으면 빈 상태를 보여 준다', async () => {
    drafts = [];
    renderPage(<DraftsPage />, routes.drafts);

    expect(await screen.findByText(DRAFTS_TEXT.emptyTitle)).toBeVisible();
  });

  it('임시 저장 삭제는 확인한 뒤에만 요청하고 목록을 다시 불러온다', async () => {
    renderPage(<DraftsPage />, routes.drafts);
    fireEvent.click(
      await screen.findByRole('button', { name: DRAFTS_TEXT.deleteLabel(friend.nickname) }),
    );
    expect(mocks.remove).not.toHaveBeenCalled();
    drafts = [];
    fireEvent.click(lastButton(element('dialog[data-name="delete-draft"][open]')));

    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith(draftPath));
    expect(await screen.findByText(DRAFTS_TEXT.emptyTitle)).toBeVisible();
  });

  it('아무것도 쓰지 않고 나가면 묻지 않고 바로 나간다', async () => {
    renderPage(<WritePage />, routes.write);
    await screen.findByLabelText(/고마웠나요/);

    clickBack();

    expect(mocks.router.replace).toHaveBeenCalledWith(routes.home);
    expect(document.querySelector(leaveDialog)).toBeNull();
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it('쓴 내용이 있으면 나갈 때 임시 저장할지 묻는다', async () => {
    renderPage(<WritePage />, routes.write);
    await typeBody('쓰던 본문');

    clickBack();

    expect(element(leaveDialog)).toHaveTextContent(WRITE_TEXT.leaveTitle);
    expect(mocks.router.replace).not.toHaveBeenCalled();
  });

  it('임시 저장을 고르면 저장을 요청한 뒤 나간다', async () => {
    renderPage(<WritePage />, routes.write);
    await typeBody('쓰던 본문');
    clickBack();

    fireEvent.click(
      within(element(leaveDialog)).getByRole('button', { name: WRITE_TEXT.leaveSave }),
    );

    await waitFor(() => expect(mocks.router.replace).toHaveBeenCalledWith(routes.home));
    expect(mocks.put).toHaveBeenCalledWith(draftPutPath, {
      json: {
        draftId: expect.any(String) as string,
        recipientUserSeq: null,
        content: '쓰던 본문',
        signature: '테스트 작성자',
        fileIds: [],
      },
    });
  });

  it('저장 안 함을 고르면 저장을 요청하지 않고 나간다', async () => {
    renderPage(<WritePage />, routes.write);
    await typeBody('쓰던 본문');
    clickBack();

    fireEvent.click(
      within(element(leaveDialog)).getByRole('button', { name: WRITE_TEXT.leaveDiscard }),
    );

    expect(mocks.router.replace).toHaveBeenCalledWith(routes.home);
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it('임시 저장에 실패하면 나가지 않고 서버가 알려 준 문구를 보여 준다', async () => {
    mocks.put.mockImplementation(() => {
      throw new Error('임시 저장은 20개까지 할 수 있습니다.');
    });
    renderPage(<WritePage />, routes.write);
    await typeBody('쓰던 본문');
    clickBack();

    fireEvent.click(
      within(element(leaveDialog)).getByRole('button', { name: WRITE_TEXT.leaveSave }),
    );

    expect(await within(element(leaveDialog)).findByRole('alert')).toHaveTextContent(
      '임시 저장은 20개까지 할 수 있습니다.',
    );
    expect(mocks.router.replace).not.toHaveBeenCalled();
  });

  it('이어 쓰는 임시 저장을 고치지 않았으면 묻지 않고 나간다', async () => {
    draft = serverDraft;
    renderPage(<WritePage />, continuePath);
    await screen.findByDisplayValue(serverDraft.content);

    clickBack();

    expect(mocks.router.replace).toHaveBeenCalledWith(routes.home);
    expect(document.querySelector(leaveDialog)).toBeNull();
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it('이어 쓰는 임시 저장을 고치고 임시 저장하면 같은 번호로 덮어쓴다', async () => {
    draft = serverDraft;
    renderPage(<WritePage />, continuePath);
    await screen.findByDisplayValue(serverDraft.content);
    await typeBody('고친 본문');
    clickBack();

    fireEvent.click(
      within(element(leaveDialog)).getByRole('button', { name: WRITE_TEXT.leaveSave }),
    );

    await waitFor(() =>
      expect(mocks.put).toHaveBeenCalledWith(draftPutPath, {
        json: expect.objectContaining({
          draftId: serverDraft.draftId,
          content: '고친 본문',
        }) as object,
      }),
    );
  });

  it('이어 쓰는 임시 저장을 고치고 저장 안 함을 고르면 저장된 임시 저장을 그대로 둔다', async () => {
    draft = serverDraft;
    renderPage(<WritePage />, continuePath);
    await screen.findByDisplayValue(serverDraft.content);
    await typeBody('고친 본문');
    clickBack();

    fireEvent.click(
      within(element(leaveDialog)).getByRole('button', { name: WRITE_TEXT.leaveDiscard }),
    );

    expect(mocks.router.replace).toHaveBeenCalledWith(routes.home);
    expect(mocks.put).not.toHaveBeenCalled();
    expect(mocks.remove).not.toHaveBeenCalled();
  });
});
