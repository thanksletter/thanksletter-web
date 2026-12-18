import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createGroupPaper as requestGroupPaper, inviteMember } from '@/entities/rolling-paper';

import { createGroupPaper } from './create-rolling-paper';

vi.mock('@/entities/rolling-paper', () => ({
  createGroupPaper: vi.fn(),
  inviteMember: vi.fn(),
}));

const PAPER = {
  name: '개발팀',
  background: { paint: 'sky', pattern: 'dots' },
  password: '',
  desc: '',
} as const;

describe('createGroupPaper', () => {
  beforeEach(() => {
    vi.mocked(requestGroupPaper).mockReset().mockResolvedValue('paper00001');
    vi.mocked(inviteMember).mockReset().mockResolvedValue();
  });

  it('고른 친구마다 만든 롤링 페이퍼로 초대를 보낸다', async () => {
    const created = await createGroupPaper({ ...PAPER, invitees: ['11', '12'] });

    expect(created.groupId).toBe('paper00001');
    expect(inviteMember).toHaveBeenCalledWith('paper00001', '11');
    expect(inviteMember).toHaveBeenCalledWith('paper00001', '12');
    expect(created.message).toBe('개발팀 롤링 페이퍼를 만들었어요. 친구 2명에게 초대를 보냈어요.');
  });

  it('고른 친구가 없으면 초대를 보내지 않는다', async () => {
    const created = await createGroupPaper({ ...PAPER, invitees: [] });

    expect(inviteMember).not.toHaveBeenCalled();
    expect(created.message).toBe(
      '개발팀 롤링 페이퍼를 만들었어요. 멤버들이 포스트잇을 붙일 수 있어요.',
    );
  });

  it('초대에 실패한 친구 수를 알려 준다', async () => {
    vi.mocked(inviteMember).mockRejectedValueOnce(new Error('실패')).mockResolvedValueOnce();

    const created = await createGroupPaper({ ...PAPER, invitees: ['11', '12'] });

    expect(created.message).toBe(
      '개발팀 롤링 페이퍼를 만들었어요. 친구 1명에게는 초대를 보내지 못했어요.',
    );
  });
});
