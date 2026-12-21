import { describe, expect, it } from 'vitest';

import { wrapText } from './canvas-image';

const context = {
  measureText: (text: string) => ({ width: text.length * 10 }),
} as unknown as CanvasRenderingContext2D;

describe('캔버스 줄바꿈', () => {
  it('단어 중간에서 끊지 않고 띄어쓰기에서 줄을 바꿉니다.', () => {
    expect(wrapText(context, '고마운 마음을 전해요', 70)).toEqual(['고마운 마음을', '전해요']);
  });

  it('한 줄보다 긴 단어는 글자 단위로 나눕니다.', () => {
    expect(wrapText(context, '가나다라마바사', 30)).toEqual(['가나다', '라마바', '사']);
  });

  it('줄바꿈과 빈 줄을 그대로 유지합니다.', () => {
    expect(wrapText(context, '안녕\n\n잘 지내', 100)).toEqual(['안녕', '', '잘 지내']);
  });
});
