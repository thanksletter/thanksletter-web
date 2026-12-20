import { describe, expect, it } from 'vitest';

import { clampField, clampText, textLength } from './text-limit';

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

  it('제한을 넘은 입력을 제외해도 커서를 입력하던 위치에 둔다', () => {
    const field = document.createElement('textarea');
    field.value = `가나A${'다'.repeat(8)}`;
    field.setSelectionRange(3, 3);

    expect(clampField(field, 10)).toBe(`가나${'다'.repeat(8)}`);
    expect(field.selectionStart).toBe(2);
    expect(field.selectionEnd).toBe(2);
  });

  it('제한 안의 입력은 그대로 둔다', () => {
    const field = document.createElement('textarea');
    field.value = '고마워';

    expect(clampField(field, 10)).toBe('고마워');
  });
});
