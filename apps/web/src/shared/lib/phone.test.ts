import { describe, expect, it } from 'vitest';

import { formatPhone, isPhone, onlyDigits } from './phone';

describe('onlyDigits', () => {
  it('숫자만 남기고 최대 길이로 자른다', () => {
    expect(onlyDigits('010-1234-5678', 11)).toBe('01012345678');
    expect(onlyDigits('010 1234 56789', 11)).toBe('01012345678');
  });
});

describe('formatPhone', () => {
  it('자릿수에 맞춰 하이픈을 넣는다', () => {
    expect(formatPhone('010')).toBe('010');
    expect(formatPhone('0101234')).toBe('010-1234');
    expect(formatPhone('01012345678')).toBe('010-1234-5678');
  });
});

describe('isPhone', () => {
  it('010으로 시작하는 11자리만 휴대폰 번호로 본다', () => {
    expect(isPhone('01012345678')).toBe(true);
    expect(isPhone('0111234567')).toBe(false);
    expect(isPhone('0101234567')).toBe(false);
  });
});
