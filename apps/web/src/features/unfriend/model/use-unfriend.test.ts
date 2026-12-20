import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteFriend, type Friend, type FriendsState } from '@/entities/friend';

import { useUnfriend } from './use-unfriend';

const show = vi.fn();
let store: FriendsState;

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/friend', () => ({
  deleteFriend: vi.fn(),
  readFriends: () => structuredClone(store),
  saveFriends: (next: FriendsState) => {
    store = structuredClone(next);
  },
  holdChange: vi.fn(),
  undoChange: vi.fn(),
  settleChange: vi.fn(),
  friendChange: (friendId: string) => `friend:${friendId}`,
}));

const friend = (id: string): Friend => ({ id, name: `친구${id}`, uid: id, tone: 1, sub: '' });

const ids = () => store.friends.map((item) => item.id);

type ShowArgs = [string, string, () => void, () => void];

describe('useUnfriend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store = { friends: [friend('1'), friend('2'), friend('3')] } as FriendsState;
  });

  it('해제하면 목록에서 먼저 빼고 되돌리기 알림을 띄운다', () => {
    const { result } = renderHook(() => useUnfriend());

    result.current(friend('2'));

    expect(ids()).toEqual(['1', '3']);
    expect(show.mock.calls[0][0]).toBe('친구2 님과 친구를 해제했어요.');
    expect(deleteFriend).not.toHaveBeenCalled();
  });

  it('되돌리기를 누르면 서버 요청 없이 원래 자리에 복원한다', () => {
    const { result } = renderHook(() => useUnfriend());

    result.current(friend('2'));
    const [, , undo] = show.mock.calls[0] as ShowArgs;
    undo();

    expect(ids()).toEqual(['1', '2', '3']);
    expect(deleteFriend).not.toHaveBeenCalled();
  });

  it('알림이 사라지면 서버에 친구 해제를 요청한다', async () => {
    vi.mocked(deleteFriend).mockResolvedValue();
    const { result } = renderHook(() => useUnfriend());

    result.current(friend('2'));
    const [, , , expire] = show.mock.calls[0] as ShowArgs;
    expire();

    await vi.waitFor(() => expect(deleteFriend).toHaveBeenCalledWith('2'));
    expect(ids()).toEqual(['1', '3']);
  });

  it('서버 요청이 실패하면 목록을 복원하고 오류를 알린다', async () => {
    vi.mocked(deleteFriend).mockRejectedValue(new Error('실패'));
    const { result } = renderHook(() => useUnfriend());

    result.current(friend('2'));
    const [, , , expire] = show.mock.calls[0] as ShowArgs;
    expire();

    await vi.waitFor(() => expect(ids()).toEqual(['1', '2', '3']));
    expect(show).toHaveBeenCalledTimes(2);
  });
});
