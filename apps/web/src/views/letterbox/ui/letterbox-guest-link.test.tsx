import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { noteKeys } from '@/entities/letter';
import { saveUser } from '@/entities/user';
import { DELETE_GUEST_NOTE_TEXT } from '@/features/delete-guest-note';
import { GUEST_NOTE_TEXT, guestNoteLink } from '@/features/send-letter';
import { routes } from '@/shared/config/routes';
import { longDate, shortDate } from '@/shared/lib/date';

import { SENT_LIST_TEXT } from '../model/sent-list-text';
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

const linkNote = {
  guestNoteSeq: 9,
  linkToken: 'guest-token',
  preview: '링크 편지 일부',
  sentAt: '2026-12-23T11:00:00Z',
  expiresAt: '2027-01-22T11:00:00Z',
};
const friendNote = {
  noteSeq: 25,
  recipientUserSeq: 8,
  recipientNickname: '민서',
  preview: '친구 편지 일부',
  sentAt: '2026-12-05T11:00:00Z',
  readAt: null,
};
const link = guestNoteLink(linkNote.linkToken);
const ok = (data: unknown) => ({
  json: () => Promise.resolve({ code: 200, message: '', data }),
});

let linkNotes: () => unknown;
let friendNotes: (typeof friendNote)[];

function renderSentBox() {
  history.replaceState(null, '', `${routes.letterbox}?tab=sent`);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 60_000 } },
  });
  render(
    <QueryClientProvider client={client}>
      <LetterboxPage />
    </QueryClientProvider>,
  );
  return client;
}

const linkRow = () => screen.findByRole('button', { name: new RegExp(linkNote.preview) });

async function openManage() {
  fireEvent.click(await linkRow());
  return within(screen.getByRole('dialog', { name: SENT_LIST_TEXT.manageLabel }));
}

async function confirmDelete() {
  const manage = await openManage();
  fireEvent.click(manage.getByRole('button', { name: SENT_LIST_TEXT.deleteLink }));
  const dialog = screen.getByRole('dialog', { name: DELETE_GUEST_NOTE_TEXT.title });
  fireEvent.click(within(dialog).getByRole('button', { name: DELETE_GUEST_NOTE_TEXT.action }));
}

describe('보낸 편지함의 링크로 보낸 편지', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    saveUser('지민', 3);
    linkNotes = () => ok([linkNote]);
    friendNotes = [friendNote];
    mocks.get.mockImplementation((path) => {
      if (path === '/api/guest-notes/sent') return linkNotes();
      if (path === '/api/notes/sent') return ok(friendNotes);
      if (path === '/api/notes/received/unread/count') return ok({ unreadCount: 0 });
      return ok([]);
    });
    mocks.remove.mockResolvedValue(undefined);
  });
  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  it('링크로 보낸 편지에 답장 전 상태와 읽을 수 있는 날짜를 표시한다.', async () => {
    renderSentBox();

    const row = await linkRow();
    expect(row).toHaveTextContent(SENT_LIST_TEXT.waitingReply);
    expect(row).toHaveTextContent(SENT_LIST_TEXT.expiry(shortDate(linkNote.expiresAt)));
  });

  it('링크를 만든 회원의 번호로 목록을 저장해 새 링크를 만들면 다시 조회하게 한다.', async () => {
    const client = renderSentBox();
    await linkRow();

    linkNotes = () => ok([{ ...linkNote, guestNoteSeq: 10, preview: '새 링크 편지' }, linkNote]);
    await client.invalidateQueries({ queryKey: noteKeys.sentGuestNotes('3') });

    expect(await screen.findByText('새 링크 편지')).toBeVisible();
  });

  it('삭제한 뒤 목록 조회가 실패해도 삭제한 편지를 목록에서 없앤다.', async () => {
    mocks.remove.mockImplementation(() => {
      linkNotes = () => ({ json: () => Promise.reject(new Error('network')) });
      return Promise.resolve();
    });
    renderSentBox();

    await confirmDelete();

    await waitFor(() => expect(screen.queryByText(linkNote.preview)).toBeNull());
  });

  it('링크로 보낸 편지를 누르면 읽을 수 있는 날짜와 함께 관리 화면을 연다.', async () => {
    renderSentBox();

    const manage = await openManage();

    expect(
      manage.getByText(GUEST_NOTE_TEXT.resultExpiry(longDate(linkNote.expiresAt))),
    ).toBeVisible();
  });

  it('공유하기를 누르면 편지 링크를 공유한다.', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    renderSentBox();

    const manage = await openManage();
    fireEvent.click(manage.getByRole('button', { name: GUEST_NOTE_TEXT.share }));

    expect(share).toHaveBeenCalledWith({ title: GUEST_NOTE_TEXT.shareTitle, url: link });
  });

  it('링크 복사를 누르면 편지 링크를 복사한다.', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderSentBox();

    const manage = await openManage();
    fireEvent.click(manage.getByRole('button', { name: GUEST_NOTE_TEXT.copyLink }));

    await waitFor(() => expect(mocks.toast.show).toHaveBeenCalledWith(GUEST_NOTE_TEXT.linkCopied));
    expect(writeText).toHaveBeenCalledWith(link);
  });

  it('링크 삭제를 누르면 바로 삭제하지 않고 먼저 확인한다.', async () => {
    renderSentBox();

    const manage = await openManage();
    fireEvent.click(manage.getByRole('button', { name: SENT_LIST_TEXT.deleteLink }));

    expect(screen.getByRole('dialog', { name: DELETE_GUEST_NOTE_TEXT.title })).toBeVisible();
    expect(screen.queryByRole('dialog', { name: SENT_LIST_TEXT.manageLabel })).toBeNull();
    expect(mocks.remove).not.toHaveBeenCalled();
  });

  it('삭제를 확인하면 편지를 삭제하고 목록에서 없앤다.', async () => {
    mocks.remove.mockImplementation(() => {
      linkNotes = () => ok([]);
      return Promise.resolve();
    });
    renderSentBox();

    await confirmDelete();

    await waitFor(() => expect(screen.queryByText(linkNote.preview)).toBeNull());
    expect(mocks.remove).toHaveBeenCalledWith(`/api/guest-notes/sent/${linkNote.guestNoteSeq}`);
    expect(mocks.toast.show).toHaveBeenCalledWith(DELETE_GUEST_NOTE_TEXT.done);
  });

  it('받은 사람이 이미 답장하기를 해서 삭제가 거절되면 목록을 다시 조회한다.', async () => {
    mocks.remove.mockImplementation(() => {
      linkNotes = () => ok([]);
      return Promise.reject(new Error('conflict'));
    });
    renderSentBox();

    await confirmDelete();

    await waitFor(() => expect(screen.queryByText(linkNote.preview)).toBeNull());
    expect(mocks.toast.show).toHaveBeenCalledTimes(1);
    expect(mocks.toast.show).not.toHaveBeenCalledWith(DELETE_GUEST_NOTE_TEXT.done);
  });

  it('링크로 보낸 편지만 있으면 보낸 편지가 없다는 안내를 표시하지 않는다.', async () => {
    friendNotes = [];
    renderSentBox();

    await linkRow();

    expect(screen.getByText(SENT_LIST_TEXT.emptyTitle)).not.toBeVisible();
  });

  it('링크로 보낸 편지를 불러오지 못해도 친구에게 보낸 편지는 표시한다.', async () => {
    linkNotes = () => ({ json: () => Promise.reject(new Error('network')) });
    renderSentBox();

    expect(await screen.findByText(SENT_LIST_TEXT.loadFailed)).toBeVisible();
    expect(screen.getByText(friendNote.preview)).toBeVisible();
  });

  it('불러오지 못한 링크로 보낸 편지를 다시 불러온다.', async () => {
    linkNotes = () => ({ json: () => Promise.reject(new Error('network')) });
    renderSentBox();
    await screen.findByText(SENT_LIST_TEXT.loadFailed);

    linkNotes = () => ok([linkNote]);
    fireEvent.click(screen.getByRole('button', { name: SENT_LIST_TEXT.retry }));

    expect(await linkRow()).toBeVisible();
  });

  it('검색어를 입력하면 링크로 보낸 편지를 숨긴다.', async () => {
    renderSentBox();
    await linkRow();

    fireEvent.change(screen.getByRole('searchbox', { name: SENT_LIST_TEXT.searchLabel }), {
      target: { value: '민서' },
    });

    expect(screen.queryByText(linkNote.preview)).toBeNull();
  });
});
