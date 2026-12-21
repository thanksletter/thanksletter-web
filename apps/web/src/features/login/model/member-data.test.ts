import { beforeEach, describe, expect, it } from 'vitest';

import {
  readBlocked,
  readBrowserMemo as readMemo,
  readFriends,
  saveFriends,
} from '@/entities/friend';
import {
  clearAll,
  clearUser,
  readBrowserStatus as readStatus,
  saveStatus,
  saveUser,
} from '@/entities/user';
import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';

const GARAM = { id: '11', name: '가람', uid: '11', tone: 1, sub: '' };
const DAON = { id: '12', name: '다온', date: '', uid: '12' };

const saveMemo = (id: string, text: string) =>
  writeMemberValue('friend-memo', {
    ...readMemberValue<Record<string, string>>('friend-memo', () => ({})),
    [id]: text,
  });

const setLegacy = (key: string, value: unknown) =>
  localStorage.setItem(`thanksletter.demo.${key}`, JSON.stringify(value));

const writeAs = (userSeq: number) => {
  saveUser(`회원${userSeq}`, userSeq);
  saveStatus(`상태${userSeq}`);
  saveMemo('11', `메모${userSeq}`);
  saveFriends({ friends: [GARAM], requests: [], sent: [], invite: 'token' });
  setLegacy('blocked', [DAON]);
};

describe('회원별 브라우저 저장 값', () => {
  beforeEach(() => localStorage.clear());

  it('계정을 바꾸면 이전 회원의 메모, 상태 메시지, 친구와 차단 목록이 보이지 않는다', () => {
    writeAs(1);

    saveUser('회원2', 2);

    expect(readMemo('11')).toBe('');
    expect(readStatus()).toBe('');
    expect(readFriends().friends).toEqual([]);
    expect(readBlocked()).toEqual([]);
  });

  it('로그아웃했다가 같은 계정으로 로그인하면 메모와 상태 메시지를 유지한다', () => {
    writeAs(1);
    clearUser();
    expect(readMemo('11')).toBe('');
    writeAs(2);
    clearUser();

    saveUser('회원1', 1);

    expect(readMemo('11')).toBe('메모1');
    expect(readStatus()).toBe('상태1');
  });

  it('로그아웃하면 서버에서 다시 받는 친구와 차단 목록을 비운다', () => {
    writeAs(1);

    clearUser();
    saveUser('회원1', 1);

    expect(readFriends().friends).toEqual([]);
    expect(readBlocked()).toEqual([]);
  });

  it('이름만 바꾸면 친구와 차단 목록을 유지한다', () => {
    writeAs(1);

    saveUser('새 이름');

    expect(readFriends().friends).toEqual([GARAM]);
    expect(readBlocked()).toEqual([DAON]);
  });

  it('회원 구분 없이 저장된 값은 로그인한 회원의 것으로 한 번만 옮긴다', () => {
    setLegacy('user', { name: '회원1', userSeq: 1 });
    setLegacy('friend-memo', { 11: '이전 메모' });
    setLegacy('status', '이전 상태');

    expect(readMemo('11')).toBe('이전 메모');
    saveUser('회원2', 2);
    expect(readMemo('11')).toBe('');
    expect(readStatus()).toBe('');
    setLegacy('status', '이전 버전 탭에서 저장한 상태');
    expect(readStatus()).toBe('');

    saveUser('회원1', 1);
    expect(readMemo('11')).toBe('이전 메모');
    expect(readStatus()).toBe('이전 상태');
  });

  it('로그인한 회원이 없으면 저장된 값을 다음에 로그인한 회원에게 옮기지 않는다', () => {
    setLegacy('friend-memo', { 11: '주인을 알 수 없는 메모' });
    setLegacy('status', '주인을 알 수 없는 상태');

    saveUser('회원2', 2);

    expect(readMemo('11')).toBe('');
    expect(readStatus()).toBe('');
  });

  it('다른 회원이 탈퇴해도 남아 있는 회원의 메모와 상태 메시지를 유지한다', () => {
    writeAs(1);
    writeAs(2);

    clearAll();

    saveUser('회원2', 2);
    expect(readMemo('11')).toBe('');
    expect(readStatus()).toBe('');
    saveUser('회원1', 1);
    expect(readMemo('11')).toBe('메모1');
    expect(readStatus()).toBe('상태1');
  });

  it('다른 회원이 탈퇴해도 아직 옮기지 못한 이전 회원의 값을 유지한다', () => {
    setLegacy('status', '이전 상태');
    localStorage.setItem('thanksletter.legacy-claimed', '1');

    saveUser('회원2', 2);
    clearAll();

    saveUser('회원1', 1);
    expect(readStatus()).toBe('이전 상태');
  });

  it('탈퇴 응답을 기다리는 동안 다른 회원으로 바뀌면 그 회원의 값을 지우지 않는다', () => {
    writeAs(2);
    writeAs(1);

    saveUser('회원2', 2);
    clearAll(1);

    saveUser('회원2', 2);
    expect(readMemo('11')).toBe('메모2');
    saveUser('회원1', 1);
    expect(readMemo('11')).toBe('');
  });
});
