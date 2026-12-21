import { describe, expect, it } from 'vitest';

import {
  imageScale,
  layoutNote,
  MARGIN,
  paperBounds,
  type PaperImageNote,
} from './paper-image-layout';

const context = {
  font: '',
  measureText: (text: string) => ({ width: text.length * 10 }),
} as unknown as CanvasRenderingContext2D;

const note = (patch: Partial<PaperImageNote> = {}): PaperImageNote => ({
  x: 100,
  y: 200,
  tilt: 0,
  text: '고마워',
  author: '민서',
  color: 'yellow',
  ...patch,
});

describe('롤링 페이퍼 이미지 배치', () => {
  it('짧은 포스트잇은 기본 크기를 유지합니다.', () => {
    const laid = layoutNote(context, note());
    expect([laid.width, laid.height]).toEqual([220, 140]);
    expect(laid.lines).toEqual(['고마워']);
  });

  it('글이 길면 포스트잇 높이가 늘어나고 화면처럼 최대 줄 수에서 자릅니다.', () => {
    const laid = layoutNote(context, note({ text: Array(80).fill('가나다').join(' ') }));
    expect(laid.textHeight).toBe(248);
    expect(laid.clipped).toBe(true);
    expect(laid.height).toBe(18 + 248 + 12 + 16 + 14);
    expect(laid.lines).toHaveLength(Math.ceil(248 / 24));
  });

  it('글씨만 쓴 포스트잇은 글 높이에 맞춥니다.', () => {
    const laid = layoutNote(context, note({ style: 'text' }));
    expect(laid.height).toBe(6 + 24 + 12 + 16 + 6);
  });

  it('기울어진 포스트잇까지 여백을 두고 이미지 범위에 포함합니다.', () => {
    const flat = paperBounds([layoutNote(context, note())]);
    const tilted = paperBounds([layoutNote(context, note({ tilt: 45 }))]);
    expect(flat.left).toBe(100 - MARGIN);
    expect(tilted.width).toBeGreaterThan(flat.width);
  });

  it('제목이 포스트잇 범위보다 넓으면 이미지 폭을 넓힙니다.', () => {
    expect(paperBounds([layoutNote(context, note())], 900).width).toBe(900);
  });

  it('큰 롤링 페이퍼는 휴대폰에서 만들 수 있는 크기로 줄입니다.', () => {
    expect(imageScale({ left: 0, top: 0, width: 800, height: 600 })).toBe(2);
    const scale = imageScale({ left: 0, top: 0, width: 20000, height: 14000 });
    expect(20000 * 14000 * scale * scale).toBeLessThanOrEqual(16_000_000);
  });
});
