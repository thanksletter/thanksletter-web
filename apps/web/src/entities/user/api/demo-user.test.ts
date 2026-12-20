import { beforeEach, describe, expect, it } from 'vitest';

import { readUid, readUserSeq, saveUser } from './demo-user';

describe('saveUser', () => {
  beforeEach(() => localStorage.clear());

  it('회원 번호와 UID를 함께 저장한다', () => {
    saveUser('지민', 1, '00A1B2');

    expect(readUserSeq()).toBe(1);
    expect(readUid()).toBe('00A1B2');
  });

  it('이름만 바꾸면 저장된 회원 번호와 UID를 유지한다', () => {
    saveUser('지민', 1, '00A1B2');

    saveUser('지민2');

    expect(readUserSeq()).toBe(1);
    expect(readUid()).toBe('00A1B2');
  });
});
