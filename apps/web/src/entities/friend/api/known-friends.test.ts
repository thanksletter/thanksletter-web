import { beforeEach, describe, expect, it } from 'vitest';

import type { Friend } from '../model/friend';
import { newFriendsMessage, rememberFriend, takeNewFriends } from './known-friends';

const friend = (id: string, name: string): Friend => ({ id, name, uid: id, tone: 1, sub: '' });

const GARAM = friend('11', '가람');
const NARAE = friend('12', '나래');
const DAON = friend('13', '다온');

describe('takeNewFriends', () => {
  beforeEach(() => localStorage.clear());

  it('처음 동기화하면 기존 친구를 새 친구로 알리지 않는다', () => {
    expect(takeNewFriends(1, [GARAM, NARAE], [])).toEqual([]);
  });

  it('지난 동기화 이후 새로 맺어진 친구를 알린다', () => {
    takeNewFriends(1, [GARAM], []);

    expect(takeNewFriends(1, [GARAM, NARAE], [GARAM])).toEqual([NARAE]);
    expect(takeNewFriends(1, [GARAM, NARAE], [GARAM, NARAE])).toEqual([]);
  });

  it('이 기기에서 직접 맺어 이미 목록에 있는 친구는 알리지 않는다', () => {
    takeNewFriends(1, [GARAM], []);

    expect(takeNewFriends(1, [GARAM, NARAE, DAON], [GARAM, DAON])).toEqual([NARAE]);
  });

  it('차단을 해제해 목록에 돌아온 기존 친구는 알리지 않는다', () => {
    takeNewFriends(1, [GARAM, NARAE], []);
    takeNewFriends(1, [GARAM], [GARAM]);
    rememberFriend(1, NARAE.id);

    expect(takeNewFriends(1, [GARAM, NARAE], [GARAM])).toEqual([]);
  });

  it('차단을 해제한 사람이 친구가 아니면 다음 동기화 뒤에는 기억하지 않는다', () => {
    takeNewFriends(1, [GARAM], []);
    rememberFriend(1, NARAE.id);
    takeNewFriends(1, [GARAM], [GARAM], Date.now() + 1);

    expect(takeNewFriends(1, [GARAM, NARAE], [GARAM])).toEqual([NARAE]);
  });

  it('차단 해제 전에 시작한 동기화가 늦게 끝나도 돌아온 기존 친구를 알리지 않는다', () => {
    takeNewFriends(1, [GARAM, NARAE], []);
    takeNewFriends(1, [GARAM], [GARAM]);
    const startedAt = Date.now() - 1;
    rememberFriend(1, NARAE.id);
    takeNewFriends(1, [GARAM], [GARAM], startedAt);

    expect(takeNewFriends(1, [GARAM, NARAE], [GARAM])).toEqual([]);
  });

  it('사용자마다 따로 기억한다', () => {
    takeNewFriends(1, [GARAM], []);

    expect(takeNewFriends(2, [GARAM, NARAE], [])).toEqual([]);
  });
});

describe('newFriendsMessage', () => {
  it('새 친구가 없으면 문구를 만들지 않는다', () => {
    expect(newFriendsMessage([])).toBeNull();
  });

  it('새 친구가 한 명이면 이름으로 알린다', () => {
    expect(newFriendsMessage([NARAE])).toBe('나래 님과 친구가 됐어요.');
  });

  it('새 친구가 여러 명이면 첫 친구와 나머지 인원으로 알린다', () => {
    expect(newFriendsMessage([NARAE, DAON])).toBe('나래 님 외 1명과 친구가 됐어요.');
  });
});
