import { canvasFont, wrapText } from '@/shared/lib/canvas-image';

import type { PaperBg, RollingNote } from '../model/paper';
import { NOTE_DEFAULT_HEIGHT, NOTE_WIDTH } from '../model/paper';

export type PaperImageNote = Pick<
  RollingNote,
  'x' | 'y' | 'tilt' | 'width' | 'height' | 'text' | 'author' | 'color' | 'style' | 'size'
>;

export type PaperImage = { title: string; background: PaperBg; notes: PaperImageNote[] };

type Padding = { top: number; side: number; bottom: number };

export type LaidNote = {
  note: PaperImageNote;
  plain: boolean;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  angle: number;
  font: string;
  size: number;
  lineHeight: number;
  lines: string[];
  textHeight: number;
  clipped: boolean;
  pad: Padding;
};

export type Bounds = { left: number; top: number; width: number; height: number };

export const AUTHOR = { weight: 700, size: 13, lineHeight: 16, gap: 12 };
export const TITLE = { weight: 700, size: 28, lineHeight: 40 };
export const MARGIN = 64;
const HEADER = TITLE.lineHeight + 32;
const MAX_SCALE = 2;
const MAX_AREA = 16_000_000;
const MAX_SIDE = 8192;

const TEXT_SIZES: Record<string, { size: number; lineHeight: number }> = {
  s: { size: 13, lineHeight: 13 * 1.6 },
  m: { size: 15, lineHeight: 15 * 1.6 },
  l: { size: 21, lineHeight: 21 * 1.45 },
};

const NOTE_PAD: Padding = { top: 18, side: 18, bottom: 14 };
const PLAIN_PAD: Padding = { top: 6, side: 8, bottom: 6 };

export function layoutNote(context: CanvasRenderingContext2D, note: PaperImageNote): LaidNote {
  const plain = note.style === 'text';
  const pad = plain ? PLAIN_PAD : NOTE_PAD;
  const { size, lineHeight } = TEXT_SIZES[note.size ?? 'm'] ?? TEXT_SIZES.m;
  const width = note.width ?? NOTE_WIDTH;
  const boxHeight = note.height ?? NOTE_DEFAULT_HEIGHT;
  const font = canvasFont(400, size);
  context.font = font;
  const wrapped = wrapText(context, note.text, width - pad.side * 2);
  const maxTextHeight = Math.max(boxHeight * 2 - 32, 248);
  const textHeight = Math.min(wrapped.length * lineHeight, maxTextHeight);
  const clipped = wrapped.length * lineHeight > maxTextHeight + 1;
  const lines = wrapped.slice(0, Math.ceil(textHeight / lineHeight));
  const content = pad.top + textHeight + AUTHOR.gap + AUTHOR.lineHeight + pad.bottom;
  const height = plain ? content : Math.max(boxHeight, content);
  return {
    note,
    plain,
    width,
    height,
    centerX: note.x + width / 2,
    centerY: note.y + height / 2,
    angle: ((note.tilt ?? 0) * Math.PI) / 180,
    font,
    size,
    lineHeight,
    lines,
    textHeight,
    clipped,
    pad,
  };
}

export function paperBounds(notes: LaidNote[], minWidth = 0): Bounds {
  const edges = notes.map(({ width, height, centerX, centerY, angle }) => {
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));
    const halfX = (width * cos + height * sin) / 2;
    const halfY = (width * sin + height * cos) / 2;
    return [centerX - halfX, centerY - halfY, centerX + halfX, centerY + halfY];
  });
  const left = Math.min(...edges.map((edge) => edge[0])) - MARGIN;
  const top = Math.min(...edges.map((edge) => edge[1])) - MARGIN - HEADER;
  const right = Math.max(...edges.map((edge) => edge[2])) + MARGIN;
  const bottom = Math.max(...edges.map((edge) => edge[3])) + MARGIN;
  return { left, top, width: Math.max(right - left, minWidth), height: bottom - top };
}

export function imageScale({ width, height }: Bounds) {
  return Math.min(
    MAX_SCALE,
    Math.sqrt(MAX_AREA / (width * height)),
    MAX_SIDE / width,
    MAX_SIDE / height,
  );
}
