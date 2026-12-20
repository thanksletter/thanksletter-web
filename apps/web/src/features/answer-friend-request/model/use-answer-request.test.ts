import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  acceptFriendRequest,
  block,
  blockUser,
  declineFriendRequest,
  type FriendRequest,
  type FriendsState,
} from '@/entities/friend';

import { useAnswerRequest } from './use-answer-request';

const show = vi.fn();
let store: FriendsState;

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/friend', () => ({
  acceptFriendRequest: vi.fn(),
  block: vi.fn(),
  blockUser: vi.fn(),
  declineFriendRequest: vi.fn(),
  readFriends: () => structuredClone(store),
  saveFriends: (next: FriendsState) => {
    store = structuredClone(next);
  },
}));

const request = (id: string): FriendRequest =>
  ({
    id,
    name: `요청${id}`,
    uid: `u${id}`,
    tone: 1,
    photo: `https://photo/${id}`,
  }) as FriendRequest;

const requestIds = () => store.requests.map((item) => item.id);

type ShowArgs = [string, string, () => void, () => void];

function setup() {
  const notify = vi.fn();
  const onRequestsEmpty = vi.fn();
  const { result } = renderHook(() => useAnswerRequest({ notify, onRequestsEmpty }));
  return { answer: result.current, notify, onRequestsEmpty };
}

describe('useAnswerRequest', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store = { friends: [], requests: [request('1'), request('2')] } as unknown as FriendsState;
  });

  it('수락하면 요청을 친구 목록 맨 앞으로 옮긴다', async () => {
    vi.mocked(acceptFriendRequest).mockResolvedValue();
    const { answer, notify } = setup();

    answer.accept(request('1'));

    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('요청1 님과 친구가 됐어요.'));
    expect(requestIds()).toEqual(['2']);
    expect(store.friends[0].id).toBe('u1');
    expect(store.friends[0].photo).toBe('https://photo/1');
  });

  it('수락에 실패하면 목록을 그대로 두고 오류를 알린다', async () => {
    vi.mocked(acceptFriendRequest).mockRejectedValue(new Error('실패'));
    const { answer, notify } = setup();

    answer.accept(request('1'));

    await vi.waitFor(() => expect(show).toHaveBeenCalled());
    expect(requestIds()).toEqual(['1', '2']);
    expect(notify).not.toHaveBeenCalled();
  });

  it('거절하면 목록에서 먼저 빼고 되돌리기를 누르면 원래 자리에 복원한다', () => {
    const { answer } = setup();

    answer.reject(request('1'));
    expect(requestIds()).toEqual(['2']);
    const [, , undo] = show.mock.calls[0] as ShowArgs;
    undo();

    expect(requestIds()).toEqual(['1', '2']);
    expect(declineFriendRequest).not.toHaveBeenCalled();
  });

  it('거절 알림이 사라지면 서버에 거절을 요청하고 실패하면 복원한다', async () => {
    vi.mocked(declineFriendRequest).mockRejectedValue(new Error('실패'));
    const { answer } = setup();

    answer.reject(request('1'));
    const [, , , expire] = show.mock.calls[0] as ShowArgs;
    expire();

    await vi.waitFor(() => expect(requestIds()).toEqual(['1', '2']));
    expect(declineFriendRequest).toHaveBeenCalledWith('1');
  });

  it('요청을 차단하면 서버에 차단을 요청하고 마지막 요청이면 빈 목록을 알린다', async () => {
    vi.mocked(blockUser).mockResolvedValue();
    store.requests = [request('1')];
    const { answer, onRequestsEmpty } = setup();

    answer.blockRequest(request('1'));

    await vi.waitFor(() => expect(onRequestsEmpty).toHaveBeenCalled());
    expect(blockUser).toHaveBeenCalledWith('u1');
    expect(block).toHaveBeenCalledWith({ id: 'u1', name: '요청1', uid: 'u1', date: '오늘' });
  });

  it('차단 요청이 실패하면 요청 목록을 그대로 둔다', async () => {
    vi.mocked(blockUser).mockRejectedValue(new Error('실패'));
    const { answer } = setup();

    answer.blockRequest(request('1'));

    await vi.waitFor(() => expect(show).toHaveBeenCalled());
    expect(requestIds()).toEqual(['1', '2']);
    expect(block).not.toHaveBeenCalled();
  });
});
