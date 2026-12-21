import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends } from '@/entities/friend';
import { type PaperMemberResponse, sentInvites } from '@/entities/rolling-paper';
import {
  cancelMemberInvite,
  inviteMember,
  kickMember,
  leaveGroup,
} from '@/features/manage-paper-members';

import { useMembers } from './use-members';

vi.mock('@/entities/friend', () => ({ readFriends: vi.fn() }));
const fetchMembers = vi.fn<(paperId: string) => Promise<PaperMemberResponse[] | null>>();

vi.mock('@/entities/rolling-paper', () => ({
  sentInvites: vi.fn(),
  paperMembersQuery: (paperId: string) => ({
    queryKey: ['paper-members', paperId],
    queryFn: () => fetchMembers(paperId),
  }),
}));
vi.mock('@/entities/user', () => ({ readUserSeq: () => 1 }));
vi.mock('@/features/manage-paper-members', () => ({
  cancelMemberInvite: vi.fn(),
  inviteMember: vi.fn(),
  kickMember: vi.fn(),
  leaveGroup: vi.fn(),
}));
vi.mock('./people', () => ({
  personOf: (id: string) => ({ id, name: `친구${id}`, tone: 1 }),
}));

const clients: QueryClient[] = [];

const GROUP = { id: 'paper00001', name: '개발팀', owner: 'mine', members: ['mine', '11'] };

function setup() {
  const deps = {
    state: { access: { group: GROUP }, userName: '나', refresh: vi.fn() },
    dialogs: { openDialog: vi.fn(), closeDialog: vi.fn() },
    menus: { setMembersMenu: vi.fn() },
    navigation: { showHub: vi.fn() },
    notify: vi.fn(),
  };
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  clients.push(queryClient);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () => useMembers(deps as unknown as Parameters<typeof useMembers>[0]),
    { wrapper },
  );
  return { result, deps };
}

describe('useMembers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(readFriends).mockReturnValue({
      friends: [
        { id: '11', name: '가람' },
        { id: '12', name: '나래' },
        { id: '13', name: '다온' },
      ],
    } as ReturnType<typeof readFriends>);
    vi.mocked(sentInvites).mockReturnValue(['13']);
    fetchMembers.mockResolvedValue(null);
  });

  afterEach(() => {
    cleanup();
    clients.splice(0).forEach((client) => client.clear());
  });

  it('서버 멤버 목록으로 멤버를 보여 주고 이미 참여한 친구는 초대 목록에서 뺀다', async () => {
    fetchMembers.mockResolvedValue([
      { userSeq: 1, nickname: '나', owner: true },
      { userSeq: 11, nickname: '가람', owner: false },
      { userSeq: 13, nickname: '다온', owner: false },
    ]);
    const { result } = setup();

    await waitFor(() => expect(result.current.roster).toHaveLength(3));
    expect(result.current.roster).toEqual([
      { id: 'mine', name: '나', owner: true },
      { id: '11', name: '가람', owner: false },
      { id: '13', name: '다온', owner: false },
    ]);
    expect(result.current.invitable.map((friend) => friend.id)).toEqual(['12']);
    expect(result.current.pending).toEqual([]);
  });

  it('서버 멤버 목록을 받기 전에는 롤링 페이퍼의 멤버로 보여 준다', () => {
    fetchMembers.mockReturnValue(new Promise(() => undefined));
    const { result } = setup();

    expect(result.current.roster).toEqual([
      { id: 'mine', name: '친구mine', owner: true },
      { id: '11', name: '친구11', owner: false },
    ]);
  });

  it('멤버 관리 창을 열면 서버 멤버 목록을 다시 조회한다', async () => {
    fetchMembers.mockResolvedValue([{ userSeq: 1, nickname: '나', owner: true }]);
    const { result, deps } = setup();
    await waitFor(() => expect(result.current.roster).toHaveLength(1));

    act(() => result.current.openManage());

    expect(deps.dialogs.openDialog).toHaveBeenCalledWith('members');
    await waitFor(() => expect(fetchMembers).toHaveBeenCalledTimes(2));
  });

  it('내보내면 서버 멤버 목록을 다시 조회한다', async () => {
    fetchMembers.mockResolvedValue([
      { userSeq: 1, nickname: '나', owner: true },
      { userSeq: 11, nickname: '가람', owner: false },
    ]);
    vi.mocked(kickMember).mockResolvedValue('내보냈어요');
    const { result } = setup();
    await waitFor(() => expect(result.current.roster[1]?.name).toBe('가람'));

    act(() => result.current.kick('11'));
    expect(result.current.kickName).toBe('가람');
    act(() => result.current.confirmKick());

    await waitFor(() => expect(fetchMembers).toHaveBeenCalledTimes(2));
  });

  it('멤버가 아닌 친구를 보낸 초대 먼저 정렬해 초대 목록으로 보여 준다', () => {
    const { result } = setup();

    expect(result.current.invitable.map((friend) => friend.id)).toEqual(['13', '12']);
    expect(result.current.pending).toEqual(['13']);
  });

  it('초대에 성공하면 안내 문구와 보낸 초대 확인 창을 보여 준다', async () => {
    vi.mocked(inviteMember).mockResolvedValue('보냈어요');
    const { result, deps } = setup();

    act(() => result.current.invite('12'));

    await waitFor(() => expect(result.current.invitedName).toBe('친구12'));
    expect(deps.notify).toHaveBeenCalledWith('보냈어요');
  });

  it('초대에 실패하면 오류 문구만 보여 준다', async () => {
    vi.mocked(inviteMember).mockRejectedValue(new Error('이미 초대한 사용자입니다.'));
    const { result, deps } = setup();

    act(() => result.current.invite('12'));

    await waitFor(() => expect(deps.notify).toHaveBeenCalled());
    expect(result.current.invitedName).toBeNull();
  });

  it('보낸 초대 확인 창에서 취소하면 초대를 취소한다', async () => {
    vi.mocked(inviteMember).mockResolvedValue('보냈어요');
    vi.mocked(cancelMemberInvite).mockResolvedValue('취소했어요');
    const { result, deps } = setup();

    act(() => result.current.invite('12'));
    await waitFor(() => expect(result.current.invitedName).toBe('친구12'));
    act(() => result.current.cancelSentInvite());

    expect(cancelMemberInvite).toHaveBeenCalledWith('paper00001', '12', '친구12');
    await waitFor(() => expect(deps.notify).toHaveBeenCalledWith('취소했어요'));
    expect(result.current.invitedName).toBeNull();
  });

  it('목록에서 초대를 취소하면 해당 친구의 초대를 취소한다', () => {
    vi.mocked(cancelMemberInvite).mockResolvedValue('취소했어요');
    const { result } = setup();

    act(() => result.current.cancelInvite('13'));

    expect(cancelMemberInvite).toHaveBeenCalledWith('paper00001', '13', '친구13');
  });

  it('같은 친구의 초대 취소가 끝나기 전에는 취소와 초대를 다시 요청하지 않는다', async () => {
    let finish: (text: string) => void = () => undefined;
    vi.mocked(cancelMemberInvite).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    vi.mocked(inviteMember).mockResolvedValue('보냈어요');
    const { result, deps } = setup();

    act(() => result.current.cancelInvite('13'));
    act(() => result.current.cancelInvite('13'));
    act(() => result.current.invite('13'));

    expect(result.current.busy('13')).toBe(true);
    expect(result.current.busy('14')).toBe(false);
    await act(async () => {
      finish('취소했어요');
      await Promise.resolve();
    });

    expect(result.current.busy('13')).toBe(false);
    expect(cancelMemberInvite).toHaveBeenCalledOnce();
    expect(inviteMember).not.toHaveBeenCalled();
    await waitFor(() => expect(deps.notify).toHaveBeenCalledWith('취소했어요'));

    act(() => result.current.invite('13'));
    await waitFor(() => expect(inviteMember).toHaveBeenCalledOnce());
  });

  it('초대 취소가 실패하면 서버 오류 문구를 알린다', async () => {
    vi.mocked(cancelMemberInvite).mockRejectedValue(new Error('취소 실패'));
    const { result, deps } = setup();

    act(() => result.current.cancelInvite('13'));

    await waitFor(() => expect(deps.notify).toHaveBeenCalled());
  });

  it('내보내기를 확인하면 서버에 요청하고 화면을 새로 고친다', async () => {
    vi.mocked(kickMember).mockResolvedValue('내보냈어요');
    const { result, deps } = setup();

    act(() => result.current.kick('11'));
    expect(result.current.kickName).toBe('친구11');
    act(() => result.current.confirmKick());

    await waitFor(() => expect(deps.state.refresh).toHaveBeenCalled());
    expect(kickMember).toHaveBeenCalledWith(GROUP, '11', '친구11');
  });

  it('확인 창을 닫으면 내보내지 않는다', () => {
    const { result } = setup();

    act(() => result.current.kick('11'));
    act(() => result.current.closeConfirm());

    expect(result.current.kickName).toBeNull();
    expect(kickMember).not.toHaveBeenCalled();
  });

  it('나가기에 성공하면 창을 닫고 목록으로 돌아간다', async () => {
    vi.mocked(leaveGroup).mockResolvedValue('나왔어요');
    const { result, deps } = setup();

    act(() => result.current.leave());

    await waitFor(() => expect(deps.navigation.showHub).toHaveBeenCalled());
    expect(deps.dialogs.closeDialog).toHaveBeenCalledWith('members');
  });

  it('나가기에 실패하면 창을 닫지 않는다', async () => {
    vi.mocked(leaveGroup).mockRejectedValue(new Error('실패'));
    const { result, deps } = setup();

    act(() => result.current.leave());

    await waitFor(() => expect(deps.notify).toHaveBeenCalled());
    expect(deps.navigation.showHub).not.toHaveBeenCalled();
  });

  it('멤버 관리를 열면 메뉴를 닫고 멤버 창을 연다', () => {
    const { result, deps } = setup();

    act(() => result.current.openManage());

    expect(deps.menus.setMembersMenu).toHaveBeenCalledWith(false);
    expect(deps.dialogs.openDialog).toHaveBeenCalledWith('members');
  });
});
