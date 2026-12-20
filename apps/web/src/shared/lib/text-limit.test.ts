import { describe, expect, it } from 'vitest';

import { clampText, textLength } from './text-limit';

describe('글자 수 제한', () => {
  it('이모지를 한 글자로 계산한다', () => {
    expect(textLength('고마워💌')).toBe(4);
  });

  it('이모지로 제한을 채워도 줄이지 않는다', () => {
    const text = '💌'.repeat(10);

    expect(clampText(text, 10)).toBe(text);
  });

  it('중간에 붙여 넣어 제한을 넘으면 붙여 넣은 글자만 줄인다', () => {
    const rest = '가'.repeat(9);

    expect(clampText(`AB${rest}`, 10, 2)).toBe(`A${rest}`);
  });

  it('제한을 넘은 글자는 제외한다', () => {
    expect(textLength(clampText('💌'.repeat(11), 10))).toBe(10);
  });
});
