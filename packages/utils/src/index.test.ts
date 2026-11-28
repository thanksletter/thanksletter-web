import { describe, expect, it } from 'vitest';

import { classNames, isRecord } from './index';

describe('classNames', () => {
  it('비어 있거나 false인 값은 뺀다', () => {
    expect(classNames('button', undefined, false, 'primary')).toBe('button primary');
  });
});

describe('isRecord', () => {
  it('배열과 null은 객체로 보지 않는다', () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
  });
});
