import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DEFAULT_ERROR_MESSAGE, HTTPError } from '@thanksletter/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETED_USER } from '@/entities/letter';
import { longDate } from '@/shared/lib/date';

import { GUEST_NOTE_LINK_TOKEN_LENGTH, GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { GuestNotePage } from './guest-note-page';

const mocks = vi.hoisted(() => ({ post: vi.fn(), search: { value: '' } }));

vi.mock('@/shared/api/api-client', () => ({ http: { post: mocks.post } }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mocks.search.value),
}));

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

const replyWith = (result: Promise<unknown>) =>
  mocks.post.mockReturnValueOnce({ json: () => result });

const succeed = (data: unknown = note) =>
  replyWith(Promise.resolve({ code: 200, message: '', data }));

const fail = (status: number) =>
  replyWith(
    Promise.reject(
      new HTTPError(
        new Response(null, { status }),
        new Request('http://localhost'),
        {} as ConstructorParameters<typeof HTTPError>[2],
      ),
    ),
  );

function renderPage() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <GuestNotePage />
    </QueryClientProvider>,
  );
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
    mocks.search.value = `token=${token}`;
  });
  afterEach(cleanup);

  it('비밀번호 입력란과 비활성화된 열람 버튼을 보여 준다.', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: GUEST_NOTE_VIEW_TEXT.lockedTitle })).toBeVisible();
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveAttribute(
      'type',
      'password',
    );
    expect(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.open })).toBeDisabled();
  });

  it('비밀번호를 입력하면 열람 버튼이 활성화된다.', () => {
    renderPage();

    fireEvent.change(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel), {
      target: { value: password },
    });

    expect(screen.getByRole('button', { name: GUEST_NOTE_VIEW_TEXT.open })).toBeEnabled();
  });

  it('비밀번호가 맞으면 보낸 사람과 본문과 서명을 보여 준다.', async () => {
    succeed();
    renderPage();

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
    renderPage();

    submitPassword();

    expect(
      await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiresOn(longDate(note.expiresAt))),
    ).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('보낸 사람이 없으면 탈퇴한 사용자로 보여 준다.', async () => {
    succeed({ ...note, senderNickname: null });
    renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.sentBy(DELETED_USER))).toBeVisible();
  });

  it('열람 요청 중에는 열람 버튼이 비활성화되어 중복 요청하지 않는다.', async () => {
    mocks.post.mockReturnValueOnce({ json: () => new Promise(() => undefined) });
    renderPage();

    submitPassword();
    fireEvent.submit(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel));

    expect(
      await screen.findByRole('button', { name: GUEST_NOTE_VIEW_TEXT.opening }),
    ).toBeDisabled();
    expect(mocks.post).toHaveBeenCalledTimes(1);
  });

  it('비밀번호가 틀리면 오류 문구를 보여 주고 입력란을 유지한다.', async () => {
    fail(403);
    renderPage();

    submitPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.wrongPassword);
    expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveValue(password);
  });

  it('비밀번호가 틀리면 입력란에 초점이 돌아온다.', async () => {
    fail(403);
    renderPage();

    submitPassword();

    await waitFor(() =>
      expect(screen.getByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).toHaveFocus(),
    );
  });

  it('열람이 잠기면 잠금 문구를 보여 준다.', async () => {
    fail(429);
    renderPage();

    submitPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(GUEST_NOTE_VIEW_TEXT.locked);
  });

  it('알 수 없는 오류면 기본 오류 문구를 보여 준다.', async () => {
    fail(500);
    renderPage();

    submitPassword();

    expect(await screen.findByRole('alert')).toHaveTextContent(DEFAULT_ERROR_MESSAGE);
  });

  it('열람 기간이 지나면 만료 화면을 보여 준다.', async () => {
    fail(410);
    renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.expiredTitle)).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('쪽지가 없으면 찾을 수 없다는 화면을 보여 준다.', async () => {
    fail(404);
    renderPage();

    submitPassword();

    expect(await screen.findByText(GUEST_NOTE_VIEW_TEXT.missingTitle)).toBeVisible();
  });

  it('주소에 토큰이 없으면 찾을 수 없다는 화면을 보여 준다.', () => {
    mocks.search.value = '';

    renderPage();

    expect(screen.getByText(GUEST_NOTE_VIEW_TEXT.missingTitle)).toBeVisible();
    expect(screen.queryByLabelText(GUEST_NOTE_VIEW_TEXT.passwordLabel)).not.toBeInTheDocument();
  });

  it('토큰 길이가 짧으면 요청하지 않고 찾을 수 없다는 화면을 보여 준다.', () => {
    mocks.search.value = 'token=short';

    renderPage();

    expect(screen.getByText(GUEST_NOTE_VIEW_TEXT.missingTitle)).toBeVisible();
    expect(mocks.post).not.toHaveBeenCalled();
  });
});
