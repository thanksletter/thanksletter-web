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
vi.mock('@/shared/lib/session-user', () => ({ watchSession: () => () => session.same }));

const session = { same: true };

const USER_SEQ = 7;
const TOKEN = 'Ab3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dF';

const ADDED = { kind: 'added', message: '민서 님과 친구가 되었어요.' };

const httpError = (status: number) =>
  new HTTPError(new Response(null, { status }), new Request('http://localhost'), {} as never);

describe('befriendPaperOwner', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    forgetBefriendAttempts();
    session.same = true;
    queryClient = new QueryClient();
    vi.mocked(readUserSeq).mockReset().mockReturnValue(USER_SEQ);
    vi.mocked(syncFriends).mockReset().mockResolvedValue([]);
    vi.mocked(befriendSharedPaperOwner)
      .mockReset()
      .mockResolvedValue({ friendAdded: true, ownerNickname: '민서' });
  });

  it('새로 친구가 되면 친구 목록을 갱신하고 안내 문구를 돌려준다', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual(ADDED);
    expect(befriendSharedPaperOwner).toHaveBeenCalledWith(TOKEN);
    expect(syncFriends).toHaveBeenCalledWith(USER_SEQ);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: friendKeys.noteRecipients(USER_SEQ) });
  });

  it('이미 친구여서 새로 맺지 않으면 안내하지 않는다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockResolvedValue({
      friendAdded: false,
      ownerNickname: '민서',
    });

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
    expect(syncFriends).not.toHaveBeenCalled();
  });

  it('로그인하지 않았으면 요청하지 않는다', async () => {
    vi.mocked(readUserSeq).mockReturnValue(undefined);

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
    expect(befriendSharedPaperOwner).not.toHaveBeenCalled();
  });

  it('같은 링크를 다시 열면 다시 요청한다', async () => {
    await befriendPaperOwner(queryClient, TOKEN);
    await befriendPaperOwner(queryClient, TOKEN);

    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(2);
  });

  it('동시에 열어도 한 번만 요청한다', async () => {
    await Promise.all([
      befriendPaperOwner(queryClient, TOKEN),
      befriendPaperOwner(queryClient, TOKEN),
    ]);

    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
  });

  it.each([405, 503])(
    '서버가 %i로 응답하면 조용히 넘어가고 다음에 다시 요청한다',
    async (status) => {
      vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(httpError(status));

      await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
      await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual(ADDED);
      expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(2);
    },
  );

  it('서버가 404로 응답하면 롤링 페이퍼를 다시 확인하도록 알린다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(httpError(404));

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'unavailable' });
    expect(syncFriends).not.toHaveBeenCalled();
  });

  it('요청 중 다른 회원으로 바뀌면 친구 목록을 갱신하지 않고 안내하지 않는다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockImplementation(() => {
      session.same = false;
      return Promise.resolve({ friendAdded: true, ownerNickname: '민서' });
    });

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
    expect(syncFriends).not.toHaveBeenCalled();
  });

  it('친구 목록 갱신이 실패해도 안내 문구를 돌려준다', async () => {
    vi.mocked(syncFriends).mockRejectedValue(new Error('network'));

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual(ADDED);
  });

  it('진행 중인 요청과 같은 링크를 다시 열면 같은 결과를 함께 받는다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(httpError(404));

    const results = await Promise.all([
      befriendPaperOwner(queryClient, TOKEN),
      befriendPaperOwner(queryClient, TOKEN),
    ]);

    expect(results).toEqual([{ kind: 'unavailable' }, { kind: 'unavailable' }]);
    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
  });
});
