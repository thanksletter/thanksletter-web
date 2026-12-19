import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  acceptFriendInvitation,
  acceptFriendRequest,
  declineFriendRequest,
  deleteFriend,
  fetchFriendInviter,
  fetchFriends,
  fetchNoteRecipients,
  fetchReceivedRequests,
  fetchSentRequests,
  issueFriendInvitation,
  sendFriendRequest,
} from './friend-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const respond = (data: unknown) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data }) }) as unknown as ReturnType<
    typeof http.get
  >;

describe('friend-api', () => {
  beforeEach(() => {
    vi.mocked(http.get).mockReset();
    vi.mocked(http.post).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it('친구 목록은 마지막 친구 번호로 다음 페이지를 이어서 조회한다', async () => {
    const page = Array.from({ length: 50 }, (_, i) => ({
      friendSeq: 100 - i,
      userSeq: i,
      nickname: `친구${i}`,
    }));
    vi.mocked(http.get)
      .mockReturnValueOnce(respond(page))
      .mockReturnValueOnce(respond([{ friendSeq: 3, userSeq: 99, nickname: '마지막' }]));

    const friends = await fetchFriends();

    expect(friends).toHaveLength(51);
    expect(http.get).toHaveBeenNthCalledWith(1, '/api/friends', { searchParams: { limit: 50 } });
    expect(http.get).toHaveBeenNthCalledWith(2, '/api/friends', {
      searchParams: { limit: 50, index: 51 },
    });
  });

  it('쪽지 받는 사람은 서버 사용자 번호와 닉네임을 사용한다', async () => {
    vi.mocked(http.get).mockReturnValue(
      respond([{ friendSeq: 13, userSeq: 46, nickname: '친구' }]),
    );

    expect(await fetchNoteRecipients()).toMatchObject([{ uid: '46', name: '친구' }]);
    expect(http.get).toHaveBeenCalledTimes(1);
  });

  it('받은 요청과 보낸 요청을 각각의 경로로 조회한다', async () => {
    vi.mocked(http.get).mockReturnValue(respond([]));

    await fetchReceivedRequests();
    await fetchSentRequests();

    expect(http.get).toHaveBeenCalledWith('/api/friends/requests/received', {
      searchParams: { limit: 50 },
    });
    expect(http.get).toHaveBeenCalledWith('/api/friends/requests/sent', {
      searchParams: { limit: 50 },
    });
  });

  it('친구 해제와 요청 거절은 페이지를 떠나도 전송되게 요청한다', async () => {
    await deleteFriend('11');
    await declineFriendRequest('7');

    expect(http.delete).toHaveBeenCalledWith('/api/friends/11', { keepalive: true });
    expect(http.post).toHaveBeenCalledWith('/api/friends/requests/7/decline', { keepalive: true });
  });

  it('친구 요청을 수락한다', async () => {
    await acceptFriendRequest('7');

    expect(http.post).toHaveBeenCalledWith('/api/friends/requests/7/accept');
  });

  it('친구 요청을 보내면 요청 결과를 돌려준다', async () => {
    vi.mocked(http.post).mockReturnValue(respond({ result: 'FRIEND' }));

    const result = await sendFriendRequest('11');

    expect(result).toBe('FRIEND');
    expect(http.post).toHaveBeenCalledWith('/api/friends/requests', {
      json: { receiverUserSeq: 11 },
    });
  });

  it('친구 초대 링크를 발급한다', async () => {
    vi.mocked(http.post).mockReturnValue(respond({ token: 't', shortUrl: 'https://s/1' }));

    const invitation = await issueFriendInvitation();

    expect(invitation).toEqual({ token: 't', shortUrl: 'https://s/1' });
    expect(http.post).toHaveBeenCalledWith('/api/friends/invitations');
  });

  it('초대 링크로 초대한 사람을 조회한다', async () => {
    const inviter = { inviterUserSeq: 1, nickname: '지민', own: false, friend: false };
    vi.mocked(http.get).mockReturnValue(respond(inviter));

    await expect(fetchFriendInviter('token')).resolves.toEqual(inviter);
    expect(http.get).toHaveBeenCalledWith('/api/friends/invitations/token');
  });

  it('초대 링크를 수락하면 수락 결과를 돌려준다', async () => {
    vi.mocked(http.post).mockReturnValue(respond({ result: 'REQUESTED' }));

    await expect(acceptFriendInvitation('token')).resolves.toBe('REQUESTED');
    expect(http.post).toHaveBeenCalledWith('/api/friends/invitations/token/accept');
  });
});
