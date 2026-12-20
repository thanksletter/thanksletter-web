import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { readMemberValue, writeMemberValue } from './member-store';

const LEGACY_STATUS = 'thanksletter.demo.status';
const USER_KEY = 'thanksletter.demo.user';

const signInAs = (userSeq: number) =>
  localStorage.setItem(USER_KEY, JSON.stringify({ name: '회원', userSeq }));
const readStatus = () => readMemberValue('status', () => '');

function failOnce() {
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
    if (key.endsWith('.status')) throw new DOMException('한도 초과', 'QuotaExceededError');
    localStorage[key] = value;
  });
  const shown = readStatus();
  spy.mockRestore();
  return shown;
}

describe('기존 값 이전 실패', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(LEGACY_STATUS, '"기존 상태"');
    signInAs(1);
    failOnce();
    expect(localStorage.getItem(LEGACY_STATUS)).toBe('"기존 상태"');
  });
  afterEach(() => vi.restoreAllMocks());

  it('저장 공간이 부족해 실패하면 다음에 다시 이전한다', () => {
    expect(readStatus()).toBe('기존 상태');
    expect(localStorage.getItem(LEGACY_STATUS)).toBeNull();
  });

  it('실패한 뒤 다른 회원이 로그인하면 이전하지 않고 원래 회원일 때 이전한다', () => {
    signInAs(2);
    expect(readStatus()).toBe('');
    signInAs(1);
    expect(readStatus()).toBe('기존 상태');
  });

  it('실패한 뒤 새로 저장한 값이 있으면 기존 값으로 덮어쓰지 않는다', () => {
    localStorage.setItem('thanksletter.member.1.status', '"새 상태"');

    expect(readStatus()).toBe('새 상태');
    expect(writeMemberValue('status', '다른 상태')).toBe(true);
    expect(readStatus()).toBe('다른 상태');
  });

  it('이전하지 못한 동안에도 기존 값을 표시한다', () => {
    localStorage.setItem(LEGACY_STATUS, '"기존 상태"');

    expect(failOnce()).toBe('기존 상태');
  });
});
