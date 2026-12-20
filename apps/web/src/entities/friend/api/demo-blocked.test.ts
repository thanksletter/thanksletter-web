import { beforeEach, describe, expect, it } from 'vitest';

import { clearBlocked, readBlocked, saveBlocked } from './demo-blocked';

describe('demo-blocked', () => {
  beforeEach(() => localStorage.clear());

  it('저장된 차단 목록이 없으면 빈 목록을 돌려준다', () => {
    expect(readBlocked()).toEqual([]);
  });

  it('차단 목록을 삭제하면 빈 목록을 돌려준다', () => {
    saveBlocked([{ id: '8', name: '민준', date: '' }]);

    clearBlocked();

    expect(readBlocked()).toEqual([]);
  });
});
