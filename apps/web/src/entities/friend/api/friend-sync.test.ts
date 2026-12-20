import { describe, expect, it, vi } from 'vitest';

import { USER_KEY } from '@/shared/lib/session-user';

import { readFriends, saveFriends } from './demo-friends';
import {
  fetchFriends,
  fetchReceivedRequests,
  fetchSentRequests,
  issueFriendInvitation,
} from './friend-api';
import { syncFriends } from './friend-sync';

vi.mock('./friend-api', () => ({
  fetchFriends: vi.fn(),
  fetchReceivedRequests: vi.fn(),
  fetchSentRequests: vi.fn(),
  issueFriendInvitation: vi.fn(),
}));
vi.mock('./demo-friends', () => ({ readFriends: vi.fn(), saveFriends: vi.fn() }));

describe('syncFriends', () => {
  it('서버의 친구, 요청 목록과 초대 링크로 저장된 목록을 바꾼다', async () => {
    vi.mocked(readFriends).mockReturnValue({ invite: 'old', memo: 'keep' } as unknown as ReturnType<
      typeof readFriends
    >);
    vi.mocked(fetchFriends).mockResolvedValue([{ friendSeq: 1, userSeq: 11, nickname: '가람' }]);
    vi.mocked(fetchReceivedRequests).mockResolvedValue([
      { friendRequestSeq: 2, userSeq: 12, nickname: '나래' },
    ]);
    vi.mocked(fetchSentRequests).mockResolvedValue([
      { friendRequestSeq: 3, userSeq: 13, nickname: '다온' },
    ]);

    vi.mocked(issueFriendInvitation).mockResolvedValue({ token: 'token', shortUrl: 'https://s/1' });

    await expect(syncFriends()).resolves.toEqual([]);

    const saved = vi.mocked(saveFriends).mock.calls[0][0];
    expect(saved).toMatchObject({ invite: 'token', memo: 'keep' });
    expect(saved.friends.map((friend) => friend.id)).toEqual(['11']);
    expect(saved.requests.map((request) => request.id)).toEqual(['2']);
    expect(saved.sent.map((sent) => sent.uid)).toEqual(['13']);
  });

  it('조회하는 동안 로그아웃하면 친구 목록을 저장하지 않는다', async () => {
    vi.mocked(saveFriends).mockClear();
    localStorage.setItem(USER_KEY, JSON.stringify({ name: '지민', userSeq: 1 }));

    const syncing = syncFriends(1);
    localStorage.removeItem(USER_KEY);

    await expect(syncing).resolves.toEqual([]);
    expect(saveFriends).not.toHaveBeenCalled();
  });
});
