import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { inviteMember, leavePaper, removeMember } from './rolling-paper-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { post: vi.fn(), delete: vi.fn() },
}));

describe('롤링 페이퍼 멤버 API', () => {
  beforeEach(() => {
    vi.mocked(http.post).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it('초대할 친구의 사용자 번호를 숫자로 보낸다', async () => {
    await inviteMember('paper00001', '11');

    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/paper00001/invitations', {
      json: { inviteeUserSeq: 11 },
    });
  });

  it('멤버를 내보내면 멤버 경로로 삭제를 요청한다', async () => {
    await removeMember('paper00001', '11');

    expect(http.delete).toHaveBeenCalledWith('/api/rolling-papers/paper00001/members/11');
  });

  it('롤링 페이퍼에서 나가면 나가기 경로로 요청한다', async () => {
    await leavePaper('paper00001');

    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/paper00001/leave');
  });
});
