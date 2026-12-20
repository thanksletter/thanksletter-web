import { beforeEach, describe, expect, it } from 'vitest';

import { findPerson, readFriends } from './demo-friends';

const EMPTY = { friends: [], requests: [], sent: [], invite: '' };

describe('demo-friends', () => {
  beforeEach(() => localStorage.clear());

  it('저장된 친구가 없으면 예시 친구 대신 빈 목록을 돌려준다', () => {
    expect(readFriends()).toEqual(EMPTY);
  });

  it('예시 친구를 실제 친구로 찾지 않는다', () => {
    expect(findPerson('f-jimin')).toBeNull();
    expect(findPerson('r-minseo')).toBeNull();
  });
});
