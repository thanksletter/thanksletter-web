import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  cancelInvitation,
  cancelInvite,
  inviteMember as sendInvitation,
  leavePaper,
  removeMember,
  type RollingGroup,
  sendInvite,
  setPapers,
} from '@/entities/rolling-paper';

import { cancelMemberInvite, inviteMember, kickMember, leaveGroup } from './manage-paper-members';

vi.mock('@thanksletter/api', () => ({
  readErrorStatus: (error: unknown) => {
    if (error instanceof ConflictError) return 409;
    if (error instanceof NotFoundError) return 404;
    return null;
  },
}));

class ConflictError extends Error {}

class NotFoundError extends Error {}

vi.mock('@/entities/rolling-paper', () => ({
  cancelInvitation: vi.fn(),
  cancelInvite: vi.fn(),
  inviteMember: vi.fn(),
  leavePaper: vi.fn(),
  removeMember: vi.fn(),
  sendInvite: vi.fn(),
  setPapers: vi.fn(),
}));

const GROUP = { id: 'paper00001', name: '개발팀', members: ['mine', '11'] } as RollingGroup;

describe('롤링 페이퍼 멤버 관리', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(sendInvitation).mockResolvedValue();
    vi.mocked(removeMember).mockResolvedValue();
    vi.mocked(leavePaper).mockResolvedValue();
  });

  it('멤버를 내보내면 서버에 요청하고 안내 문구를 돌려준다', async () => {
    const message = await kickMember(GROUP, '11', '지민');

    expect(removeMember).toHaveBeenCalledWith('paper00001', '11');
    expect(message).toBe('지민 님을 그룹에서 내보냈어요.');
  });

  it('친구를 초대하면 서버에 요청한 뒤 보낸 초대로 기록한다', async () => {
    const message = await inviteMember(GROUP, '12', '민준');

    expect(sendInvitation).toHaveBeenCalledWith('paper00001', '12');
    expect(sendInvite).toHaveBeenCalledWith('paper00001', '12');
    expect(message).toBe('민준 님에게 참여 요청을 보냈어요.');
  });

  it('이미 초대한 친구라 서버가 409로 응답하면 보낸 초대로 기록하고 이미 보냈다고 알려 준다', async () => {
    vi.mocked(sendInvitation).mockRejectedValueOnce(new ConflictError('conflict'));

    const message = await inviteMember(GROUP, '12', '민준');

    expect(sendInvite).toHaveBeenCalledWith('paper00001', '12');
    expect(message).toBe('민준 님에게는 이미 참여 요청을 보냈어요.');
  });

  it('서버 초대가 실패하면 보낸 초대로 기록하지 않는다', async () => {
    vi.mocked(sendInvitation).mockRejectedValueOnce(new Error('실패'));

    await expect(inviteMember(GROUP, '12', '민준')).rejects.toThrow('실패');
    expect(sendInvite).not.toHaveBeenCalled();
  });

  it('보낸 초대를 취소하면 서버 초대를 취소하고 기록을 지운다', async () => {
    const message = await cancelMemberInvite('paper00001', '12', '민준');

    expect(cancelInvitation).toHaveBeenCalledWith('paper00001', '12');
    expect(cancelInvite).toHaveBeenCalledWith('paper00001', '12');
    expect(message).toBe('민준 님에게 보낸 초대를 취소했어요.');
  });

  it('서버에 남은 초대가 없으면 기록만 지운다', async () => {
    vi.mocked(cancelInvitation).mockRejectedValueOnce(new NotFoundError());

    await expect(cancelMemberInvite('paper00001', '12', '민준')).resolves.toBe(
      '민준 님에게 보낸 초대를 취소했어요.',
    );
    expect(cancelInvite).toHaveBeenCalledWith('paper00001', '12');
  });

  it('친구가 이미 응답한 초대면 기록을 지우고 다시 초대할 수 있다고 알려 준다', async () => {
    vi.mocked(cancelInvitation).mockRejectedValueOnce(new ConflictError('conflict'));

    const message = await cancelMemberInvite('paper00001', '12', '민준');

    expect(cancelInvite).toHaveBeenCalledWith('paper00001', '12');
    expect(message).toBe(
      '민준 님이 이미 응답한 초대예요. 참여하지 않았다면 다시 초대할 수 있어요.',
    );
  });

  it('서버 초대 취소가 실패하면 기록을 지우지 않는다', async () => {
    vi.mocked(cancelInvitation).mockRejectedValueOnce(new Error('실패'));

    await expect(cancelMemberInvite('paper00001', '12', '민준')).rejects.toThrow('실패');
    expect(cancelInvite).not.toHaveBeenCalled();
  });

  it('롤링 페이퍼에서 나가면 목록에서 해당 롤링 페이퍼를 뺀다', async () => {
    const queryClient = new QueryClient();

    const message = await leaveGroup(queryClient, GROUP);

    expect(leavePaper).toHaveBeenCalledWith('paper00001');
    const change = vi.mocked(setPapers).mock.calls[0][1];
    expect(
      change([{ paperId: 'paper00001' }, { paperId: 'paper00002' }] as Parameters<
        typeof change
      >[0]),
    ).toEqual([{ paperId: 'paper00002' }]);
    expect(message).toBe('개발팀 그룹에서 나왔어요.');
  });
});
