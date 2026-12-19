import { toneOf } from '@/entities/friend';
import { readJSON, writeJSON } from '@/shared/lib/store';

export const CURSOR_SHAPES = [
  'arrow',
  'hand',
  'pen',
  'heart',
  'star',
  'sparkle',
  'plane',
  'smile',
] as const;

export type CursorShape = (typeof CURSOR_SHAPES)[number];

export const CURSOR_TONES = [1, 3, 7, 4, 6, 2, 5, 8] as const;

export const SHAPE_NAMES: Record<CursorShape, string> = {
  arrow: '화살표',
  hand: '손',
  pen: '펜',
  heart: '하트',
  star: '별',
  sparkle: '반짝이',
  plane: '종이비행기',
  smile: '웃는 얼굴',
};

export const TONE_NAMES: Record<number, string> = {
  1: '파랑',
  2: '초록',
  3: '보라',
  4: '빨강',
  5: '청록',
  6: '주황',
  7: '분홍',
  8: '회색',
};

export type CursorStyle = { shape: CursorShape; tone: number };

const STYLE_KEY = 'thanksletter.cursor-style';

export const isCursorShape = (value: unknown): value is CursorShape =>
  CURSOR_SHAPES.includes(value as CursorShape);

export const isCursorTone = (value: unknown): value is number =>
  CURSOR_TONES.includes(value as (typeof CURSOR_TONES)[number]);

export function isCursorStyle(value: unknown): value is CursorStyle {
  if (typeof value !== 'object' || value === null) return false;
  const { shape, tone } = value as Record<string, unknown>;
  return isCursorShape(shape) && isCursorTone(tone);
}

export const defaultCursorStyle = (userSeq?: number): CursorStyle => ({
  shape: 'arrow',
  tone: userSeq === undefined ? CURSOR_TONES[0] : toneOf(userSeq),
});

export const readCursorStyle = (fallback: CursorStyle) =>
  readJSON<CursorStyle>(STYLE_KEY, () => fallback, isCursorStyle);

export const saveCursorStyle = (style: CursorStyle) => writeJSON(STYLE_KEY, style);
