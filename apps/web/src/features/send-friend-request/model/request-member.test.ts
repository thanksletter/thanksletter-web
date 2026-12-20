import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends, saveFriends, sendFriendRequest } from '@/entities/friend';
import { clearUser, saveUser } from '@/entities/user';

import { requestMember } from './request-member';

vi.mock('@/entities/friend', () => ({
  readFriends: vi.fn(),
  saveFriends: vi.fn(),
  sendFriendRequest: vi.fn(),
}));

const TARGET = { uid: '9', name: '하늘', tone: 4 };
const STATE = { friends: [], sent: [], invite: '', requests: [{ uid: '9' }] };

describe('requestMember', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    saveUser('가람', 1);
    vi.mocked(readFriends).mockReturnValue(STATE as unknown as ReturnType<typeof readFriends>);
  });

  it('친구 요청을 전송하면 보낸 요청에 추가한다', async () => {
    vi.mocked(sendFriendRequest).mockResolvedValue('REQUESTED');

    const message = await requestMember(TARGET);

    expect(sendFriendRequest).toHaveBeenCalledWith('9');
    expect(vi.mocked(saveFriends).mock.calls[0]?.[0].sent).toMatchObject([TARGET]);
    expect(message).toContain('하늘');
  });

  it('상대가 먼저 요청했으면 친구에 추가하고 받은 요청에서 제외한다', async () => {
    vi.mocked(sendFriendRequest).mockResolvedValue('FRIEND');

    await requestMember(TARGET);

    const saved = vi.mocked(saveFriends).mock.calls[0]?.[0];
    expect(saved?.friends).toMatchObject([{ id: '9', ...TARGET }]);
    expect(saved?.requests).toEqual([]);
    expect(saved?.sent).toEqual([]);
  });

  it('요청에 실패하면 친구 상태를 변경하지 않는다', async () => {
    vi.mocked(sendFriendRequest).mockRejectedValue(new Error('실패'));

    await expect(requestMember(TARGET)).rejects.toThrow('실패');
    expect(saveFriends).not.toHaveBeenCalled();
  });

  it.each(['FRIEND', 'REQUESTED'] as const)(
    '응답이 %s로 오기 전에 회원이 바뀌면 새 회원의 친구 상태를 변경하지 않는다',
    async (result) => {
      vi.mocked(sendFriendRequest).mockImplementation(() => {
        clearUser();
        saveUser('나래', 2);
        return Promise.resolve(result);
      });

      await requestMember(TARGET);

      expect(saveFriends).not.toHaveBeenCalled();
    },
  );
});
