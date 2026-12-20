import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveFriends } from '@/entities/friend';

import { useFriends } from '../../model/use-friends';
import { FriendsPending } from './friends-pending';

function Names() {
  const state = useFriends();
  return <p>{state ? state.friends.map((friend) => friend.name).join() : '조회 전'}</p>;
}

describe('친구 목록 조회 전', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('서버에서 받은 친구가 없으면 예시 친구를 표시하지 않는다', () => {
    render(<Names />);
    expect(screen.getByText('조회 전')).toBeTruthy();
  });

  it('서버에서 받은 친구를 저장하면 그 친구를 표시한다', () => {
    const friend = { id: '1', name: '가람', uid: '1', tone: 1, sub: '' };
    saveFriends({ friends: [friend], requests: [], sent: [], invite: '' });
    render(<Names />);
    expect(screen.getByText('가람')).toBeTruthy();
  });

  it('조회에 실패하면 다시 시도할 수 있다', () => {
    const onRetry = vi.fn();
    render(<FriendsPending failed onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
