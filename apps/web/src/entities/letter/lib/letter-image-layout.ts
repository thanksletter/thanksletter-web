export type LetterImage = {
  date: string;
  to: string;
  body: string;
  sign: string;
  photos?: ImageBitmap[];
};

type TextBlock = {
  text: string;
  weight: number;
  size: number;
  lineHeight: number;
  gap: number;
  soft?: boolean;
};

export type PhotoFrame = { left: number; top: number; width: number; height: number };

export type LaidBlock = TextBlock & { font: string; lines: string[] };

export const WIDTH = 720;
export const PADDING = 56;
export const SCALE = 2;
const PHOTO_GAP = 12;
const PHOTO_COLUMNS = 3;
const PHOTO_MARGIN = 28;
const FONT = '"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  text.split('\n').forEach((paragraph) => {
    let line = '';
    Array.from(paragraph.trim()).forEach((char) => {
      const next = line + char;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line.trimEnd());
        line = char.trim() ? char : '';
      } else {
        line = next;
      }
    });
    lines.push(line);
  });
  return lines;
}

export function layout(context: CanvasRenderingContext2D, letter: LetterImage): LaidBlock[] {
  const maxWidth = WIDTH - PADDING * 2;
  const blocks: TextBlock[] = [
    { text: letter.date, weight: 400, size: 22, lineHeight: 34, gap: 0, soft: true },
    { text: letter.to, weight: 700, size: 30, lineHeight: 44, gap: 10 },
    { text: letter.body, weight: 400, size: 26, lineHeight: 47, gap: 18 },
    { text: letter.sign, weight: 400, size: 26, lineHeight: 40, gap: 28 },
  ];
  return blocks.map((block) => {
    const font = `${block.weight} ${block.size}px ${FONT}`;
    context.font = font;
    return { ...block, font, lines: wrapLines(context, block.text, maxWidth) };
  });
}

export function layoutPhotos(count: number): { frames: PhotoFrame[]; height: number } {
  if (count === 0) return { frames: [], height: 0 };
  const columns = Math.min(count, PHOTO_COLUMNS);
  const width = (WIDTH - PADDING * 2 - PHOTO_GAP * (columns - 1)) / columns;
  const height = count === 1 ? (width * 3) / 4 : width;
  const frames = Array.from({ length: count }, (_, index) => ({
    left: PADDING + (index % columns) * (width + PHOTO_GAP),
    top: PHOTO_MARGIN + Math.floor(index / columns) * (height + PHOTO_GAP),
    width,
    height,
  }));
  const rows = Math.ceil(count / columns);
  return { frames, height: PHOTO_MARGIN + rows * height + (rows - 1) * PHOTO_GAP };
}
