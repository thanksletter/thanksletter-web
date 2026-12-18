import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loadPapers } from '@/entities/rolling-paper';
import { isSignedIn } from '@/entities/user';
import { answerPaperInvite } from '@/features/answer-paper-invite';

import { usePaperInvites } from './use-paper-invites';

const fetchInvites = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));

vi.mock('@thanksletter/api', () => ({
  readErrorMessage: (error: Error) => error.message,
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/friend', () => ({ toneOf: (userSeq: number) => userSeq % 6 }));
vi.mock('@/entities/rolling-paper', () => ({
  inviteListQuery: () => ({ queryKey: ['rolling-papers', 'invites'], queryFn: fetchInvites }),
  loadPapers: vi.fn(),
}));
vi.mock('@/entities/user', () => ({ isSignedIn: vi.fn() }));
vi.mock('@/features/answer-paper-invite', () => ({ answerPaperInvite: vi.fn() }));

const INVITE = {
  invitationSeq: 7,
  rollingPaperId: 'paper00001',
  title: '개발팀',
  inviterUserSeq: 11,
  inviterNickname: '가람',
  memberCount: 3,
};

function setup(ready = true) {
  const deps = {
    ready,
    state: { refresh: vi.fn() },
    dialogs: { openDialog: vi.fn(), closeDialog: vi.fn() },
    notify: vi.fn(),
    onCreate: vi.fn(),
  };
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () => usePaperInvites(deps as unknown as Parameters<typeof usePaperInvites>[0]),
    { wrapper },
  );
  return { result, deps };
}

describe('usePaperInvites', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchInvites.mockResolvedValue([INVITE]);
    vi.mocked(isSignedIn).mockReturnValue(true);
    vi.mocked(loadPapers).mockResolvedValue([]);
  });

  it('받은 참여 요청을 초대한 사람과 멤버 수와 함께 보여 준다', async () => {
    const { result } = setup();

    await waitFor(() => expect(result.current.count).toBe(1));
    expect(result.current.rows[0]).toMatchObject({
      id: '7',
      title: '개발팀',
      from: { name: '가람', tone: 5 },
      meta: '3명 참여',
    });
  });

  it('로그인하지 않았으면 참여 요청을 조회하지 않는다', () => {
    vi.mocked(isSignedIn).mockReturnValue(false);
    const { result } = setup();

    expect(result.current.count).toBe(0);
    expect(fetchInvites).not.toHaveBeenCalled();
  });

  it('승인하면 참여 문구를 보여 주고 롤링 페이퍼 목록과 참여 요청을 다시 불러온다', async () => {
    vi.mocked(answerPaperInvite).mockResolvedValue('개발팀에 참여했어요.');
    const { result, deps } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));
    fetchInvites.mockResolvedValue([]);

    act(() => result.current.rows[0].answer(true));

    await waitFor(() => expect(result.current.count).toBe(0));
    expect(answerPaperInvite).toHaveBeenCalledWith(INVITE, true);
    expect(deps.notify).toHaveBeenCalledWith('개발팀에 참여했어요.');
    expect(loadPapers).toHaveBeenCalled();
    expect(deps.state.refresh).toHaveBeenCalled();
  });

  it('승인에 실패하면 오류 문구를 보여 주고 참여 요청을 다시 보여 준다', async () => {
    vi.mocked(answerPaperInvite).mockRejectedValue(
      new Error('이미 처리한 롤링 페이퍼 초대입니다.'),
    );
    const { result, deps } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));

    act(() => result.current.rows[0].answer(true));

    await waitFor(() =>
      expect(deps.notify).toHaveBeenCalledWith('이미 처리한 롤링 페이퍼 초대입니다.'),
    );
    await waitFor(() => expect(result.current.count).toBe(1));
    expect(deps.state.refresh).not.toHaveBeenCalled();
  });

  it('거절하면 목록에서 숨기고 되돌리기 알림을 보여 준다', async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));

    act(() => result.current.rows[0].answer(false));

    expect(result.current.count).toBe(0);
    expect(toast.show).toHaveBeenCalledWith(
      '개발팀 참여 요청을 거절했어요.',
      '되돌리기',
      expect.any(Function),
      expect.any(Function),
    );
    expect(answerPaperInvite).not.toHaveBeenCalled();
  });

  it('거절을 되돌리면 참여 요청을 다시 보여 준다', async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));
    act(() => result.current.rows[0].answer(false));
    const undo = toast.show.mock.calls[0][2] as () => void;

    act(() => undo());

    expect(result.current.count).toBe(1);
    expect(answerPaperInvite).not.toHaveBeenCalled();
  });

  it('되돌리기 알림이 사라지면 서버에 거절을 요청한다', async () => {
    vi.mocked(answerPaperInvite).mockResolvedValue('개발팀 참여 요청을 거절했어요.');
    const { result } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));
    act(() => result.current.rows[0].answer(false));
    fetchInvites.mockResolvedValue([]);
    const expire = toast.show.mock.calls[0][3] as () => void;

    act(() => expire());

    await waitFor(() => expect(answerPaperInvite).toHaveBeenCalledWith(INVITE, false));
    await waitFor(() => expect(result.current.count).toBe(0));
  });

  it('거절 요청에 실패하면 오류 문구를 보여 주고 참여 요청을 다시 보여 준다', async () => {
    vi.mocked(answerPaperInvite).mockRejectedValue(
      new Error('롤링 페이퍼 초대를 찾을 수 없습니다.'),
    );
    const { result, deps } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));
    act(() => result.current.rows[0].answer(false));
    const expire = toast.show.mock.calls[0][3] as () => void;

    act(() => expire());

    await waitFor(() =>
      expect(deps.notify).toHaveBeenCalledWith('롤링 페이퍼 초대를 찾을 수 없습니다.'),
    );
    await waitFor(() => expect(result.current.count).toBe(1));
  });

  it('참여 요청 창을 열면 목록을 다시 불러오고 메뉴를 닫는다', async () => {
    const { result, deps } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));

    act(() => result.current.openInvites());

    expect(deps.dialogs.openDialog).toHaveBeenCalledWith('invites');
    await waitFor(() => expect(fetchInvites).toHaveBeenCalledTimes(2));
  });

  it('메뉴를 열면 목록을 다시 불러오고 만들기를 누르면 메뉴를 닫고 만들기를 연다', async () => {
    const { result, deps } = setup();
    await waitFor(() => expect(result.current.count).toBe(1));

    act(() => result.current.toggleMenu());

    expect(result.current.menu).toBe(true);
    await waitFor(() => expect(fetchInvites).toHaveBeenCalledTimes(2));

    act(() => result.current.create());

    expect(result.current.menu).toBe(false);
    expect(deps.onCreate).toHaveBeenCalled();
  });

  it('참여 요청 창에서 새로 만들기를 누르면 창을 닫고 만들기를 연다', () => {
    const { result, deps } = setup();

    act(() => result.current.startCreate());

    expect(deps.dialogs.closeDialog).toHaveBeenCalledWith('invites');
    expect(deps.onCreate).toHaveBeenCalled();
  });

  it('Esc를 누르면 열린 메뉴를 닫는다', () => {
    const { result } = setup();
    act(() => result.current.toggleMenu());

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });

    expect(result.current.menu).toBe(false);
  });
});
