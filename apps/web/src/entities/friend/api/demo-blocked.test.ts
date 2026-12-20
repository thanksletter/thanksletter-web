import { beforeEach, describe, expect, it } from 'vitest';

import { readBlocked } from './demo-blocked';

describe('demo-blocked', () => {
  beforeEach(() => localStorage.clear());

  it('저장된 차단 목록이 없으면 빈 목록을 돌려준다', () => {
    expect(readBlocked()).toEqual([]);
  });
});
