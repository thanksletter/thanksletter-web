import { beforeEach, describe, expect, it, vi } from 'vitest';

import { answerInvite } from '@/entities/rolling-paper';

import { answerPaperInvite } from './answer-paper-invite';

vi.mock('@/entities/rolling-paper', () => ({ answerInvite: vi.fn() }));

const INVITE = {
  invitationSeq: 7,
  rollingPaperId: 'paper00001',
  title: '개발팀',
  inviterUserSeq: 11,
  inviterNickname: '가람',
  memberCount: 3,
};

describe('answerPaperInvite', () => {
  beforeEach(() => {
    vi.mocked(answerInvite).mockReset().mockResolvedValue();
  });

  it('승인하면 서버에 승인을 요청하고 참여 문구를 돌려준다', async () => {
    await expect(answerPaperInvite(INVITE, true)).resolves.toBe('개발팀에 참여했어요.');
    expect(answerInvite).toHaveBeenCalledWith(7, true);
  });

  it('거절하면 서버에 거절을 요청하고 거절 문구를 돌려준다', async () => {
    await expect(answerPaperInvite(INVITE, false)).resolves.toBe('개발팀 참여 요청을 거절했어요.');
    expect(answerInvite).toHaveBeenCalledWith(7, false);
  });
});
