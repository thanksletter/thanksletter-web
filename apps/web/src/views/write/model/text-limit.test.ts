import { describe, expect, it } from 'vitest';

import { BODY_LIMIT, bodyMaxLength, clampBody, textLength } from './text-limit';

describe('본문 글자 수', () => {
  it('이모지를 한 글자로 계산한다', () => {
    expect(textLength('고마워💌')).toBe(4);
  });

  it('이모지로 1,000자를 채워도 줄이지 않는다', () => {
    const body = '💌'.repeat(BODY_LIMIT);

    expect(clampBody(body)).toBe(body);
    expect(bodyMaxLength(body)).toBe(body.length);
  });

  it('중간에 붙여 넣어 1,000자를 넘으면 붙여 넣은 글자만 줄인다', () => {
    const rest = '가'.repeat(BODY_LIMIT - 1);

    expect(clampBody(`AB${rest}`, 2)).toBe(`A${rest}`);
  });

  it('1,000자를 넘은 글자는 제외한다', () => {
    expect(textLength(clampBody('💌'.repeat(BODY_LIMIT + 1)))).toBe(BODY_LIMIT);
  });
});
