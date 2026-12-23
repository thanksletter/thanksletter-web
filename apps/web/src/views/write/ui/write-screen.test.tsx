import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ToastProvider } from '@thanksletter/ui/toast';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { NoteDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';
import { GUEST_NOTE_TEXT } from '@/features/send-letter';
import { http } from '@/shared/api/api-client';

import { WriteScreen } from './write-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock('@/widgets/app-shell', () => ({
  AppShell: ({ topbar, children }: { topbar: ReactNode; children: ReactNode }) => (
    <>
      {topbar}
      {children}
    </>
  ),
  Topbar: ({ onBack, action }: { onBack: () => void; action: ReactNode }) => (
    <>
      <button type="button" onClick={onBack}>
        뒤로
      </button>
      {action}
    </>
  ),
}));

const draft: NoteDraft = {
  draftId: 'draft-1',
  recipient: { name: '친구', uid: '13' },
  body: '본문',
  sign: '이전 서명',
  photos: [],
  removeOn: '',
};

const reply = (data: unknown) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data }) }) as never;

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name, hidden: true }));

const chooseLink = () =>
  fireEvent.click(screen.getByRole('button', { name: GUEST_NOTE_TEXT.chooseLink }));

const createLink = () => {
  const dialog = screen.getByRole('dialog', { name: GUEST_NOTE_TEXT.passwordTitle });
  fireEvent.click(within(dialog).getByRole('button', { name: GUEST_NOTE_TEXT.createLink }));
};

function editSign(recipient: NoteDraft['recipient']) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>
        <WriteScreen serverDraft={{ ...draft, recipient }} onRestart={vi.fn()} />
      </ToastProvider>
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getAllByRole('button', { name: '수정하기', hidden: true })[0]);
  fireEvent.change(screen.getByLabelText('서명'), { target: { value: '새 서명' } });
}

describe('완료를 누르지 않은 서명', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    history.replaceState(null, '');
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
    };
    saveUser('작성자', 1);
    vi.mocked(http.get).mockReturnValue(reply([]));
    vi.mocked(http.post).mockReturnValue(reply({ noteSeq: 1, linkToken: 'token', expiresAt: '' }));
    vi.mocked(http.put).mockReturnValue(reply(null));
    vi.mocked(http.delete).mockReturnValue(reply(null));
  });
  afterEach(cleanup);

  it('작성 완료를 누르면 새 서명으로 발송한다', async () => {
    editSign(draft.recipient);
    press('작성 완료');
    press('보내기');

    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith('/api/notes', {
        json: expect.objectContaining({ signature: '새 서명' }) as unknown,
      }),
    );
  });

  it('다음을 눌러 링크로 보내면 새 서명으로 발송한다', async () => {
    editSign(null);
    press('다음');
    chooseLink();
    fireEvent.change(screen.getByLabelText('비밀번호'), { target: { value: 'pass1' } });
    createLink();

    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith('/api/guest-notes', {
        json: expect.objectContaining({ signature: '새 서명', draftId: 'draft-1' }) as unknown,
      }),
    );
  });

  it('미리 보기에 새 서명을 표시한다', () => {
    editSign(draft.recipient);
    press('미리 보기');

    expect(screen.getByLabelText('받는 사람에게 보일 화면')).toHaveTextContent('새 서명 드림');
  });

  it('링크 만들기에 실패한 뒤 다시 시도하면 같은 draftId를 전송한다', async () => {
    vi.mocked(http.post).mockImplementationOnce(() => {
      throw new Error('응답 끊김');
    });
    editSign(null);
    press('다음');
    chooseLink();
    fireEvent.change(screen.getByLabelText('비밀번호'), { target: { value: 'pass1' } });
    createLink();
    expect(await screen.findByText('응답 끊김')).toBeInTheDocument();
    createLink();

    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(2));
    const draftIds = vi
      .mocked(http.post)
      .mock.calls.map(([, options]) => (options?.json as { draftId: string }).draftId);
    expect(draftIds).toEqual(['draft-1', 'draft-1']);
  });

  it('서명만 바꾸고 나갈 때 임시 저장하면 새 서명을 저장한다', async () => {
    editSign(draft.recipient);
    press('뒤로');
    expect(screen.getByText('임시 저장할까요?').closest('dialog')).toHaveAttribute('open');
    press('임시 저장');

    await waitFor(() =>
      expect(http.put).toHaveBeenCalledWith('/api/notes/draft', {
        json: expect.objectContaining({ signature: '새 서명' }) as unknown,
      }),
    );
  });
});
