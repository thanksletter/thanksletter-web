import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DEFAULT_ERROR_MESSAGE, HTTPError } from '@thanksletter/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { toneOf } from '@/entities/friend';
import { DELETED_USER, readDraft } from '@/entities/letter';
import { clearUser, saveUser, takeReturnTo } from '@/entities/user';
import { REPLY_GUEST_NOTE_TEXT } from '@/features/reply-guest-note';
import { GUEST_NOTE_REPLY_PARAM, routes } from '@/shared/config/routes';
import { longDate } from '@/shared/lib/date';

import { GUEST_NOTE_LINK_TOKEN_LENGTH, GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { GuestNotePage } from './guest-note-page';

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  enter: vi.fn(),
  push: vi.fn(),
  search: { value: '' },
}));

vi.mock('@/shared/api/api-client', () => ({
  http: {
    post: (path: string, options: { json: { password: string | null } }): unknown =>
      path.endsWith('/open') && options.json.password === null
        ? mocks.enter(path, options)
        : mocks.post(path, options),
  },
}));
vi.mock('@/entities/friend', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  syncFriends: vi.fn(() => Promise.resolve()),
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mocks.search.value),
  useRouter: () => ({ push: mocks.push }),
}));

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

const token = 'a'.repeat(GUEST_NOTE_LINK_TOKEN_LENGTH);
const password = 'pass1';
const note = {
  senderNickname: 'sender',
  content: 'first line\nsecond line',
  signature: 'sign',
  photos: [{ fileId: 'file-1', url: 'https://photo.test/1' }],
  sentAt: '2026-12-19T00:00:00Z',
  expiresAt: '2027-01-18T00:00:00Z',
};

const accepted = { noteSeq: 7, senderUserSeq: 21, senderNickname: 'sender' };
const serverMessage = 'server says no';

const replyWith = (result: Promise<unknown>) =>
  mocks.post.mockReturnValueOnce({ json: () => result });

const succeed = (data: unknown = note) =>
  replyWith(Promise.resolve({ code: 200, message: '', data }));

const httpError = (status: number, data?: unknown) => {
  const error = new HTTPError(
    new Response(null, { status }),
    new Request('http://localhost'),
    {} as ConstructorParameters<typeof HTTPError>[2],
  );
  error.data = data;
  return error;
};

const fail = (status: number, data?: unknown) =>
  mocks.post.mockReturnValueOnce({ json: () => Promise.reject(httpError(status, data)) });

const enterWith = (data: unknown) =>
  mocks.enter.mockReturnValue({ json: () => Promise.resolve({ code: 200, message: '', data }) });

const failToEnter = (status: number) =>
  mocks.enter.mockReturnValue({ json: () => Promise.reject(httpError(status)) });

async function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <GuestNotePage />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
}

function replyReturnUrl() {
  const url = new URL(location.href);
  url.searchParams.set(GUEST_NOTE_REPLY_PARAM, '1');
  return url;
}

function submitPassword(value = password) {
  fireEvent.change(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel), {
    target: { value },
  });
  fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.open }));
}

describe('GuestNotePage', () => {
  beforeEach(() => {
    mocks.post.mockReset();
    failToEnter(403);
    mocks.search.value = `token=${token}`;
  });
  afterEach(cleanup);

  it('비밀번호 입력란과 비활성화된 열람 버튼을 보여 준다.', async () => {
    await renderPage();

    expect(screen.getByRole('heading', { name: GUEST_NOTE_VIEW_TEXT.lockedTitle })).toBeVisible();
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveAttribute(
      'type',
      'password',
    );
    expect(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.open })).toBeDisabled();
  });

  it('비밀번호를 입력하면 열람 버튼이 활성화된다.', async () => {
    await renderPage();

    fireEvent.change(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel), {
      target: { value: password },
    });

    expect(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.open })).toBeEnabled();
  });

  it('비밀번호가 맞으면 보낸 사람과 본문과 서명을 보여 준다.', async () => {
    succeed();
    await renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.sentBy(note.senderNickname))).toBeVisible();
    expect(screen.getByText(/first line/)).toBeVisible();
    expect(screen.getByText(GUEST_NOTE_VIEW_TEXT.signedBy(note.signature))).toBeVisible();
    expect(mocks.post).toHaveBeenCalledWith(`/api/guest-notes/${token}/open`, {
      json: { password },
    });
  });

  it('비밀번호가 맞으면 만료일 안내를 보여 주고 입력란은 사라진다.', async () => {
    succeed();
    await renderPage();

    submitPassword();

    expect(
      await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiresOn(longDate(note.expiresAt))),
    ).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('보낸 사람이 없으면 탈퇴한 사용자로 보여 준다.', async () => {
    succeed({ ...note, senderNickname: null });
    await renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.sentBy(DELETED_USER))).toBeVisible();
  });

  it('열람 요청 중에는 열람 버튼이 비활성화되어 중복 요청하지 않는다.', async () => {
    mocks.post.mockReturnValueOnce({ json: () => new Promise(() => undefined) });
    await renderPage();

    submitPassword();
    fireEvent.submit(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel));

    expect(
      await screen.findByRole('button', { name: GUEST_NOTE_VIEW_TEXT.opening }),
    ).toBeDisabled();
    expect(mocks.post).toHaveBeenCalledTimes(1);
  });

  it('비밀번호가 틀리면 오류 문구를 보여 주고 입력란을 유지한다.', async () => {
    fail(403);
    await renderPage();

    submitPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.wrongPassword);
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveValue(password);
  });

  it('형식에 맞지 않는 비밀번호는 요청하지 않고 비밀번호 오류로 표시한다.', async () => {
    await renderPage();

    submitPassword('123');

    expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.wrongPassword);
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveValue('123');
    expect(mocks.post).not.toHaveBeenCalled();
  });

  it('비밀번호가 틀리면 입력란에 초점이 돌아온다.', async () => {
    fail(403);
    await renderPage();

    submitPassword();

    await waitFor(() =>
      expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveFocus(),
    );
  });

  it('열람이 잠기면 잠금 문구를 보여 준다.', async () => {
    fail(429);
    await renderPage();

    submitPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.locked);
  });

  it('알 수 없는 오류면 기본 오류 문구를 보여 준다.', async () => {
    fail(500);
    await renderPage();

    submitPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(DEFAULT_ERROR_MESSAGE);
  });

  it('열람 기간이 지나면 만료 화면을 보여 준다.', async () => {
    fail(410);
    await renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiredTitle)).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('쪽지가 없으면 찾을 수 없다는 화면을 보여 준다.', async () => {
    fail(404);
    await renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.missingTitle)).toBeVisible();
  });

  it('주소에 토큰이 없으면 찾을 수 없다는 화면을 보여 준다.', async () => {
    mocks.search.value = '';

    await renderPage();

    expect(screen.getByText(GUEST_NOTE_VIEW_TEXT.missingTitle)).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('토큰 길이가 짧으면 요청하지 않고 찾을 수 없다는 화면을 보여 준다.', async () => {
    mocks.search.value = 'token=short';

    await renderPage();

    expect(screen.getByText(GUEST_NOTE_VIEW_TEXT.missingTitle)).toBeVisible();
    expect(mocks.post).not.toHaveBeenCalled();
  });
});

async function openNote(data: unknown = note) {
  succeed(data);
  await renderPage();
  submitPassword();
  await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiresOn(longDate(note.expiresAt)));
}

const replyButton = () =>
  screen.getByRole('button', { name: REPLY_GUEST_NOTE_TEXT.reply(note.senderNickname) });

describe('GuestNotePage 답장하기', () => {
  beforeEach(() => {
    mocks.post.mockReset();
    failToEnter(403);
    mocks.push.mockReset();
    mocks.search.value = `token=${token}`;
    clearUser();
    sessionStorage.clear();
    localStorage.clear();
  });
  afterEach(cleanup);

  it('쪽지를 열면 보낸 사람에게 답장하는 버튼을 보여 준다.', async () => {
    await openNote();

    expect(replyButton()).toBeVisible();
  });

  it('비밀번호를 입력하기 전에는 답장하는 버튼이 없다.', async () => {
    await renderPage();

    expect(
      screen.queryByRole('button', { name: REPLY_GUEST_NOTE_TEXT.reply(note.senderNickname) }),
    ).not.toBeInTheDocument();
  });

  it('보낸 사람이 없으면 답장하는 버튼을 보여 주지 않는다.', async () => {
    await openNote({ ...note, senderNickname: null });

    expect(screen.queryByRole('button', { name: /답장/ })).not.toBeInTheDocument();
  });

  it('로그인하지 않았으면 로그인 안내 창을 보여 준다.', async () => {
    await openNote();

    fireEvent.click(replyButton());

    expect(
      await screen.findByRole('dialog', { name: REPLY_GUEST_NOTE_TEXT.loginTitle }),
    ).toBeVisible();
    expect(screen.getByText(REPLY_GUEST_NOTE_TEXT.loginBody(note.senderNickname))).toBeVisible();
    expect(mocks.post).toHaveBeenCalledTimes(1);
  });

  it('로그인하지 않았으면 답장 수락을 요청하지 않는다.', async () => {
    await openNote();

    fireEvent.click(replyButton());

    expect(mocks.post).not.toHaveBeenCalledWith(
      expect.stringContaining('/accept'),
      expect.anything(),
    );
  });

  it('로그인하기를 누르면 답장 표시를 붙인 쪽지 주소를 돌아올 주소로 저장한다.', async () => {
    await openNote();
    fireEvent.click(replyButton());

    fireEvent.click(await screen.findByRole('button', { name: REPLY_GUEST_NOTE_TEXT.login }));

    const back = replyReturnUrl();
    expect(takeReturnTo()).toBe(`${back.pathname}${back.search}${back.hash}`);
  });

  it('로그인하기를 누르면 답장 표시를 붙인 돌아올 주소와 함께 로그인 화면으로 이동한다.', async () => {
    await openNote();
    fireEvent.click(replyButton());

    fireEvent.click(await screen.findByRole('button', { name: REPLY_GUEST_NOTE_TEXT.login }));

    const back = replyReturnUrl();
    expect(mocks.push).toHaveBeenCalledWith(
      `${routes.login}?next=${encodeURIComponent(`${back.pathname}${back.search}`)}`,
    );
  });

  it('닫기를 누르면 로그인 안내 창이 닫힌다.', async () => {
    await openNote();
    fireEvent.click(replyButton());

    fireEvent.click(await screen.findByRole('button', { name: REPLY_GUEST_NOTE_TEXT.close }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(mocks.push).not.toHaveBeenCalled();
  });

  describe('로그인한 경우', () => {
    beforeEach(() => saveUser('me', 5));

    it('열람에 사용한 비밀번호로 답장 수락을 요청한다.', async () => {
      await openNote();
      succeed(accepted);

      fireEvent.click(replyButton());

      await waitFor(() => expect(mocks.push).toHaveBeenCalled());
      expect(mocks.post).toHaveBeenLastCalledWith(`/api/guest-notes/${token}/accept`, {
        json: { password },
      });
    });

    it('보낸 사람을 받는 사람으로 정해 쪽지 쓰기 화면으로 이동한다.', async () => {
      await openNote();
      succeed(accepted);

      fireEvent.click(replyButton());

      await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(routes.write));
      expect(readDraft()?.recipient).toEqual({
        name: accepted.senderNickname,
        uid: String(accepted.senderUserSeq),
        tone: toneOf(accepted.senderUserSeq),
      });
    });

    it('이미 다른 사람이 수락했으면 안내 문구를 보여 준다.', async () => {
      await openNote();
      fail(409);

      fireEvent.click(replyButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(
        GUEST_NOTE_VIEW_TEXT.replyConflict,
      );
      expect(mocks.push).not.toHaveBeenCalled();
    });

    it('열람이 잠겼으면 잠금 문구를 보여 준다.', async () => {
      await openNote();
      fail(429);

      fireEvent.click(replyButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.locked);
    });

    it('서버가 거절 사유를 알려 주면 그 문구를 보여 준다.', async () => {
      await openNote();
      fail(403, { code: 403, message: serverMessage });

      fireEvent.click(replyButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(serverMessage);
    });

    it('쪽지를 찾을 수 없으면 찾을 수 없다는 문구를 보여 준다.', async () => {
      await openNote();
      fail(404);

      fireEvent.click(replyButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.missingTitle);
    });

    it('알 수 없는 오류면 기본 오류 문구를 보여 준다.', async () => {
      await openNote();
      fail(500);

      fireEvent.click(replyButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(DEFAULT_ERROR_MESSAGE);
    });

    it('열람 기간이 지났으면 만료 화면으로 바꾼다.', async () => {
      await openNote();
      fail(410);

      fireEvent.click(replyButton());

      expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiredTitle)).toBeVisible();
      expect(screen.queryByText(/first line/)).not.toBeInTheDocument();
    });
  });
});

describe('GuestNotePage 로그인 후 답장 비밀번호 확인', () => {
  beforeEach(() => {
    mocks.post.mockReset();
    failToEnter(403);
    mocks.push.mockReset();
    mocks.search.value = `token=${token}&${GUEST_NOTE_REPLY_PARAM}=1`;
    clearUser();
    sessionStorage.clear();
    localStorage.clear();
    saveUser('me', 5);
  });
  afterEach(cleanup);

  function submitReplyPassword(value = password) {
    fireEvent.change(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel), {
      target: { value },
    });
    fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.replyWrite }));
  }

  it('답장하려면 비밀번호를 다시 입력하라는 안내를 보여 준다.', async () => {
    await renderPage();

    expect(
      screen.getByRole('heading', { name: GUEST_NOTE_VIEW_TEXT.replyPasswordTitle }),
    ).toBeVisible();
  });

  it('답장하러 돌아왔을 때 열람이 잠겨 있으면 입력란과 잠금 문구를 보여 준다.', async () => {
    failToEnter(429);
    await renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.locked);
    expect(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.replyWrite })).toBeVisible();
  });

  it('로그인하지 않았으면 일반 열람 화면을 보여 준다.', async () => {
    clearUser();
    await renderPage();

    expect(screen.getByRole('heading', { name: GUEST_NOTE_VIEW_TEXT.lockedTitle })).toBeVisible();
  });

  it('입력한 비밀번호로 답장 수락을 요청한다.', async () => {
    succeed(accepted);
    await renderPage();

    submitReplyPassword();

    await waitFor(() =>
      expect(mocks.post).toHaveBeenCalledWith(`/api/guest-notes/${token}/accept`, {
        json: { password },
      }),
    );
  });

  it('수락되면 보낸 사람을 받는 사람으로 정해 쪽지 쓰기 화면으로 이동한다.', async () => {
    succeed(accepted);
    await renderPage();

    submitReplyPassword();

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(routes.write));
    expect(readDraft()?.recipient).toEqual({
      name: accepted.senderNickname,
      uid: String(accepted.senderUserSeq),
      tone: toneOf(accepted.senderUserSeq),
    });
  });

  it('수락된 뒤에는 답장 쓰기 버튼이 비활성화되어 다시 요청하지 않는다.', async () => {
    succeed(accepted);
    await renderPage();

    submitReplyPassword();
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(routes.write));
    fireEvent.submit(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel));

    expect(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.replyWriting })).toBeDisabled();
    expect(mocks.post).toHaveBeenCalledTimes(1);
  });

  it('서버가 거절 사유를 알려 주면 그 문구를 보여 주고 입력란을 유지한다.', async () => {
    fail(403, { code: 403, message: serverMessage });
    await renderPage();

    submitReplyPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(serverMessage);
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveValue(password);
  });

  it('열람 기간이 지났으면 만료 화면을 보여 준다.', async () => {
    fail(410);
    await renderPage();

    submitReplyPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiredTitle)).toBeVisible();
  });
});

describe('GuestNotePage 비밀번호가 없는 쪽지', () => {
  beforeEach(() => {
    mocks.post.mockReset();
    mocks.push.mockReset();
    mocks.enter.mockReset();
    enterWith(note);
    mocks.search.value = `token=${token}`;
    clearUser();
    sessionStorage.clear();
    localStorage.clear();
  });
  afterEach(cleanup);

  it('링크를 열면 비밀번호 입력란 없이 쪽지를 보여 준다.', async () => {
    await renderPage();

    expect(screen.getByText(/first line/)).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
    expect(mocks.enter).toHaveBeenCalledWith(`/api/guest-notes/${token}/open`, {
      json: { password: null },
    });
  });

  it('로그인한 사용자가 답장하기를 누르면 비밀번호 없이 수락을 요청한다.', async () => {
    saveUser('me', 5);
    await renderPage();
    succeed(accepted);

    fireEvent.click(replyButton());

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(routes.write));
    expect(mocks.post).toHaveBeenCalledWith(`/api/guest-notes/${token}/accept`, {
      json: { password: null },
    });
    expect(
      screen.queryByRole('button', { name: REPLY_GUEST_NOTE_TEXT.reply(note.senderNickname) }),
    ).not.toBeInTheDocument();
  });

  it('로그인한 뒤 답장하러 돌아오면 비밀번호 입력란 없이 쪽지와 답장 버튼을 보여 준다.', async () => {
    mocks.search.value = `token=${token}&${GUEST_NOTE_REPLY_PARAM}=1`;
    saveUser('me', 5);
    await renderPage();

    expect(replyButton()).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
    expect(mocks.post).not.toHaveBeenCalled();
  });

  it.each([
    [404, GUEST_NOTE_VIEW_TEXT.missingTitle],
    [410, GUEST_NOTE_VIEW_TEXT.expiredTitle],
  ])('링크를 열 때 %i 응답이면 닫힌 화면을 보여 준다.', async (status, title) => {
    failToEnter(status);
    await renderPage();

    expect(screen.getByText(title)).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('링크를 열 때 열람이 잠겨 있으면 입력란과 잠금 문구를 보여 준다.', async () => {
    failToEnter(429);
    await renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.locked);
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toBeVisible();
  });

  it('링크를 열다가 서버 오류가 나면 다시 시도해 쪽지를 볼 수 있다.', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    failToEnter(500);
    await renderPage();
    const retry = await screen.findByRole('button', { name: '다시 시도' });
    enterWith(note);

    fireEvent.click(retry);

    expect(await screen.findByText(/first line/)).toBeVisible();
    vi.mocked(console.error).mockRestore();
  });
});
