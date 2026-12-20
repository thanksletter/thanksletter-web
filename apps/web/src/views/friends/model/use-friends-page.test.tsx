import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as FriendModule from '@/entities/friend';
import { saveFriends, syncFriends } from '@/entities/friend';
import type * as UserModule from '@/entities/user';

import { useFriendsPage } from './use-friends-page';

vi.mock('@/entities/friend', async (importOriginal) => ({
  ...(await importOriginal<typeof FriendModule>()),
  syncFriends: vi.fn(),
}));
vi.mock('@/entities/user', async (importOriginal) => ({
  ...(await importOriginal<typeof UserModule>()),
  readUserSeq: () => 1,
}));
vi.mock('@/features/answer-friend-request', () => ({ useAnswerRequest: () => ({}) }));
vi.mock('@/features/edit-friend-memo', () => ({ useMemoEditor: () => ({}) }));
vi.mock('@/features/unfriend', () => ({ useUnfriend: () => ({}) }));
vi.mock('./use-friend-add', () => ({ useFriendAdd: () => ({}) }));
vi.mock('./use-friend-menu', () => ({ useFriendMenu: () => ({}) }));
vi.mock('./use-request-detail', () => ({ useRequestDetail: () => ({}) }));
vi.mock('./use-requests-view', () => ({ useRequestsView: () => ({}) }));

describe('useFriendsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(syncFriends).mockReset();
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('친구 조회에 실패하면 실패 상태가 되고 다시 시도하면 다시 조회한다', async () => {
    vi.mocked(syncFriends).mockRejectedValueOnce(new Error('fail')).mockResolvedValueOnce([]);
    const { result } = renderHook(() => useFriendsPage());

    await waitFor(() => expect(result.current.failed).toBe(true));
    act(() => result.current.retry());

    expect(result.current.failed).toBe(false);
    await waitFor(() => expect(syncFriends).toHaveBeenCalledTimes(2));
  });

  it('조회한 친구를 저장하지 못하면 실패 상태가 되고 다시 시도하면 친구를 표시한다', async () => {
    const friend = { id: '1', name: '가람', uid: '1', tone: 1, sub: '' };
    vi.mocked(syncFriends).mockResolvedValueOnce([]);
    const { result } = renderHook(() => useFriendsPage());
    await waitFor(() => expect(result.current.failed).toBe(true));

    vi.mocked(syncFriends).mockImplementationOnce(() => {
      saveFriends({ friends: [friend], requests: [], sent: [], invite: '' });
      return Promise.resolve([]);
    });
    act(() => result.current.retry());

    await waitFor(() => expect(result.current.data?.friends).toEqual([friend]));
    expect(result.current.failed).toBe(false);
  });

  it('브라우저가 저장소 접근을 차단해도 실패 상태가 된다', async () => {
    vi.mocked(syncFriends).mockResolvedValueOnce([]);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('차단', 'SecurityError');
    });
    const { result } = renderHook(() => useFriendsPage());

    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.data).toBeNull();
  });
});
