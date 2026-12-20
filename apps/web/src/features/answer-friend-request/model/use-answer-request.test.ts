import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  acceptFriendRequest,
  block,
  blockUser,
  declineFriendRequest,
  type FriendRequest,
  type FriendsState,
  syncFriends,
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
  holdChange: vi.fn(),
  undoChange: vi.fn(),
  settleChange: vi.fn(),
  requestChange: (requestId: string) => `request:${requestId}`,
  syncFriends: vi.fn(),
  newFriendsMessage: () => null,
}));
vi.mock('@/entities/user', () => ({ readUserSeq: () => 3, readUserId: () => 'u3' }));

const httpError = (status: number) =>
  new HTTPError(new Response(null, { status }), new Request('http://localhost/api'), {} as never);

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
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
  const { result } = renderHook(() => useAnswerRequest({ notify, onRequestsEmpty }), { wrapper });
  return { answer: result.current, result, client, notify, onRequestsEmpty };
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

  it('수락을 두 번 눌러도 한 번만 요청하고 처리하는 동안 버튼을 잠근다', async () => {
    let finish: () => void = () => undefined;
    vi.mocked(acceptFriendRequest)
      .mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)))
      .mockRejectedValue(httpError(409));
    const { result, notify } = setup();

    act(() => {
      result.current.accept(request('1'));
      result.current.accept(request('1'));
      result.current.reject(request('1'));
    });
    expect(result.current.busy('1')).toBe(true);
    expect(result.current.busy('2')).toBe(false);
    finish();

    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('요청1 님과 친구가 됐어요.'));
    await vi.waitFor(() => expect(result.current.busy('1')).toBe(false));
    expect(acceptFriendRequest).toHaveBeenCalledTimes(1);
    expect(show).not.toHaveBeenCalled();
  });

  it.each([409, 404])('이미 처리된 요청이라 %i를 받으면 목록을 다시 맞춘다', async (status) => {
    vi.mocked(acceptFriendRequest).mockRejectedValue(httpError(status));
    vi.mocked(syncFriends).mockImplementation(() => {
      store = { friends: [], requests: [] } as unknown as FriendsState;
      return Promise.resolve([]);
    });
    const { answer, onRequestsEmpty } = setup();

    answer.accept(request('1'));

    await vi.waitFor(() => expect(onRequestsEmpty).toHaveBeenCalled());
    expect(syncFriends).toHaveBeenCalledWith(3);
    expect(requestIds()).toEqual([]);
  });

  it('거절하려던 요청이 이미 처리됐으면 복원하지 않고 목록을 다시 맞춘다', async () => {
    vi.mocked(declineFriendRequest).mockRejectedValue(httpError(409));
    vi.mocked(syncFriends).mockResolvedValue([]);
    const { answer } = setup();

    answer.reject(request('1'));
    const [, , , expire] = show.mock.calls[0] as ShowArgs;
    expire();

    await vi.waitFor(() => expect(syncFriends).toHaveBeenCalledWith(3));
    expect(requestIds()).toEqual(['2']);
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

  it('요청을 차단하면 편지함을 다시 불러오게 한다', async () => {
    vi.mocked(blockUser).mockResolvedValue();
    const { answer, client, notify } = setup();
    const reset = vi.spyOn(client, 'resetQueries');

    answer.blockRequest(request('1'));

    await vi.waitFor(() => expect(notify).toHaveBeenCalled());
    expect(reset).toHaveBeenCalledWith({ queryKey: ['notes', 'u3'] });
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
