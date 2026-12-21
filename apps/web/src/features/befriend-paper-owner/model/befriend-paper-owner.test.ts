import { QueryClient } from '@tanstack/react-query';
import { HTTPError } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';

import { befriendPaperOwner, forgetBefriendAttempts } from './befriend-paper-owner';

vi.mock('@/entities/friend', () => ({
  friendKeys: {
    noteRecipients: (userSeq: number | undefined) => ['note-recipient-friends', userSeq],
  },
  syncFriends: vi.fn(),
}));
vi.mock('@/entities/rolling-paper', () => ({ befriendSharedPaperOwner: vi.fn() }));
vi.mock('@/entities/user', () => ({ readUserSeq: vi.fn() }));

const USER_SEQ = 7;
const TOKEN = 'Ab3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dF';

const httpError = (status: number) =>
  new HTTPError(new Response(null, { status }), new Request('http://localhost'), {} as never);

describe('befriendPaperOwner', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    forgetBefriendAttempts();
    queryClient = new QueryClient();
    vi.mocked(readUserSeq).mockReset().mockReturnValue(USER_SEQ);
    vi.mocked(syncFriends).mockReset().mockResolvedValue([]);
    vi.mocked(befriendSharedPaperOwner)
      .mockReset()
      .mockResolvedValue({ friendAdded: true, ownerNickname: '민서' });
  });

  it('새로 친구가 되면 친구 목록을 갱신하고 안내 문구를 돌려준다', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBe(
      '민서 님과 친구가 맺어졌어요.',
    );
    expect(befriendSharedPaperOwner).toHaveBeenCalledWith(TOKEN);
    expect(syncFriends).toHaveBeenCalledWith(USER_SEQ);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: friendKeys.noteRecipients(USER_SEQ) });
  });

  it('이미 친구여서 새로 맺지 않으면 안내하지 않는다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockResolvedValue({
      friendAdded: false,
      ownerNickname: '민서',
    });

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBeNull();
    expect(syncFriends).not.toHaveBeenCalled();
  });

  it('로그인하지 않았으면 요청하지 않는다', async () => {
    vi.mocked(readUserSeq).mockReturnValue(undefined);

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBeNull();
    expect(befriendSharedPaperOwner).not.toHaveBeenCalled();
  });

  it('같은 링크는 한 번만 요청한다', async () => {
    await befriendPaperOwner(queryClient, TOKEN);
    await befriendPaperOwner(queryClient, TOKEN);

    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
  });

  it('동시에 열어도 한 번만 요청한다', async () => {
    await Promise.all([
      befriendPaperOwner(queryClient, TOKEN),
      befriendPaperOwner(queryClient, TOKEN),
    ]);

    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
  });

  it.each([404, 405])(
    '서버가 %i로 응답하면 조용히 넘어가고 다시 요청하지 않는다',
    async (status) => {
      vi.mocked(befriendSharedPaperOwner).mockRejectedValue(httpError(status));

      await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBeNull();
      await befriendPaperOwner(queryClient, TOKEN);
      expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
    },
  );

  it('일시적으로 실패하면 조용히 넘어가고 다음에 다시 요청한다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(httpError(503));

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBeNull();
    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBe(
      '민서 님과 친구가 맺어졌어요.',
    );
    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(2);
  });

  it('친구 목록 갱신이 실패해도 안내 문구를 돌려준다', async () => {
    vi.mocked(syncFriends).mockRejectedValue(new Error('network'));

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toBe(
      '민서 님과 친구가 맺어졌어요.',
    );
  });

  it('다른 회원으로 로그인하면 같은 링크도 다시 요청한다', async () => {
    await befriendPaperOwner(queryClient, TOKEN);
    vi.mocked(readUserSeq).mockReturnValue(8);
    await befriendPaperOwner(queryClient, TOKEN);

    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(2);
  });
});
