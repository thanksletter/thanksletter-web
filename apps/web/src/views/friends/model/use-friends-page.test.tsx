import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as FriendModule from '@/entities/friend';
import { syncFriends } from '@/entities/friend';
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
    vi.mocked(syncFriends).mockReset();
  });

  it('친구 조회에 실패하면 실패 상태가 되고 다시 시도하면 다시 조회한다', async () => {
    vi.mocked(syncFriends).mockRejectedValueOnce(new Error('fail')).mockResolvedValueOnce([]);
    const { result } = renderHook(() => useFriendsPage());

    await waitFor(() => expect(result.current.failed).toBe(true));
    act(() => result.current.retry());

    expect(result.current.failed).toBe(false);
    await waitFor(() => expect(syncFriends).toHaveBeenCalledTimes(2));
  });
});
