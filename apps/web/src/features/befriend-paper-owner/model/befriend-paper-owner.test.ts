import { QueryClient } from '@tanstack/react-query';
import { HTTPError } from '@thanksletter/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner, fetchSharePreview } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';

import {
  befriendLinkOwner,
  befriendPaperOwner,
  forgetBefriendAttempts,
  MAX_ATTEMPTS,
  RETRY_DELAY,
} from './befriend-paper-owner';

vi.mock('@/entities/friend', () => ({
  friendKeys: {
    noteRecipients: (userSeq: number | undefined) => ['note-recipient-friends', userSeq],
  },
  syncFriends: vi.fn(),
}));
vi.mock('@/entities/rolling-paper', () => ({
  befriendSharedPaperOwner: vi.fn(),
  fetchSharePreview: vi.fn(),
}));
vi.mock('@/entities/user', () => ({ readUserSeq: vi.fn() }));
vi.mock('@/shared/lib/session-user', () => ({ watchSession: () => () => session.same }));

const session = { same: true };

const USER_SEQ = 7;
const TOKEN = 'Ab3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dF';

const ADDED = { kind: 'added', message: '민서 님과 친구가 되었어요.' };

const preview = (member: boolean) => ({
  rollingPaperId: 'paper00001',
  title: '우리 팀',
  ownerUserSeq: 3,
  ownerNickname: '민서',
  memberCount: 2,
  member,
  passwordRequired: false,
});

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

  it('서버가 405로 응답하면 다시 시도하지 않고 다음에 다시 요청한다', async () => {
    vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(httpError(405));

    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
    expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
    await expect(befriendPaperOwner(queryClient, TOKEN)).resolves.toEqual(ADDED);
  });

  describe('일시적인 실패', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it.each([
      ['409', httpError(409)],
      ['503', httpError(503)],
      ['네트워크 오류', new TypeError('Failed to fetch')],
    ])('%s로 실패하면 잠시 후 한 번 더 시도한다', async (_, error) => {
      vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(error);

      const result = befriendPaperOwner(queryClient, TOKEN);
      await vi.advanceTimersByTimeAsync(RETRY_DELAY);

      await expect(result).resolves.toEqual(ADDED);
      expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(2);
    });

    it('다시 시도하기 전에 다른 회원으로 바뀌면 다시 요청하지 않는다', async () => {
      vi.mocked(befriendSharedPaperOwner).mockRejectedValueOnce(httpError(503));

      const result = befriendPaperOwner(queryClient, TOKEN);
      session.same = false;
      await vi.advanceTimersByTimeAsync(RETRY_DELAY);

      await expect(result).resolves.toEqual({ kind: 'none' });
      expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(1);
    });

    it('두 번 실패해도 세 번째 시도에서 성공하면 친구가 된다', async () => {
      vi.mocked(befriendSharedPaperOwner)
        .mockRejectedValueOnce(httpError(503))
        .mockRejectedValueOnce(httpError(409));

      const result = befriendPaperOwner(queryClient, TOKEN);
      await vi.advanceTimersByTimeAsync(RETRY_DELAY * 2);

      await expect(result).resolves.toEqual(ADDED);
      expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(MAX_ATTEMPTS);
    });

    it('최대 3번까지만 시도하고 모두 실패하면 조용히 넘어간다', async () => {
      vi.mocked(befriendSharedPaperOwner).mockRejectedValue(httpError(503));

      const result = befriendPaperOwner(queryClient, TOKEN);
      await vi.advanceTimersByTimeAsync(RETRY_DELAY * 5);

      await expect(result).resolves.toEqual({ kind: 'none' });
      expect(befriendSharedPaperOwner).toHaveBeenCalledTimes(MAX_ATTEMPTS);
    });
  });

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

  describe('befriendLinkOwner', () => {
    it('개인 롤링 페이퍼 링크면 주인과 친구를 맺는다', async () => {
      vi.mocked(fetchSharePreview).mockRejectedValue(httpError(404));

      await expect(befriendLinkOwner(queryClient, TOKEN)).resolves.toEqual(ADDED);
      expect(befriendSharedPaperOwner).toHaveBeenCalledWith(TOKEN);
    });

    it('참여하지 않은 그룹 롤링 페이퍼 링크면 친구를 맺지 않는다', async () => {
      vi.mocked(fetchSharePreview).mockResolvedValue(preview(false));

      await expect(befriendLinkOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
      expect(befriendSharedPaperOwner).not.toHaveBeenCalled();
    });

    it('이미 참여한 그룹 롤링 페이퍼 링크면 주인과 친구를 맺는다', async () => {
      vi.mocked(fetchSharePreview).mockResolvedValue(preview(true));

      await expect(befriendLinkOwner(queryClient, TOKEN)).resolves.toEqual(ADDED);
    });

    it('링크 종류를 확인하는 동안 다른 회원으로 바뀌면 친구를 맺지 않는다', async () => {
      vi.mocked(fetchSharePreview).mockImplementation(() => {
        session.same = false;
        return Promise.reject(httpError(404));
      });

      await expect(befriendLinkOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
      expect(befriendSharedPaperOwner).not.toHaveBeenCalled();
    });

    it('링크 종류를 확인하지 못하면 친구를 맺지 않는다', async () => {
      vi.mocked(fetchSharePreview).mockRejectedValue(httpError(500));

      await expect(befriendLinkOwner(queryClient, TOKEN)).resolves.toEqual({ kind: 'none' });
      expect(befriendSharedPaperOwner).not.toHaveBeenCalled();
    });
  });
});
