import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { USER_KEY } from '@/shared/lib/session-user';

import { saveFriends } from './demo-friends';
import { useFriendMemo } from './use-friend-memo';

const saveFriendWith = (memo: string | null) =>
  saveFriends({
    friends: [{ id: '11', uid: '11', name: '나래', tone: 1, sub: '', memo }],
    requests: [],
    sent: [],
    invite: '',
  });

describe('useFriendMemo', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(USER_KEY, JSON.stringify({ name: '가람', userSeq: 1 }));
  });

  it('친구 목록이 늦게 도착하면 서버 메모를 다시 표시한다', () => {
    const { result } = renderHook(() => useFriendMemo('11'));
    expect(result.current).toBe('');

    act(() => saveFriendWith('서버 메모'));

    expect(result.current).toBe('서버 메모');
  });
});
