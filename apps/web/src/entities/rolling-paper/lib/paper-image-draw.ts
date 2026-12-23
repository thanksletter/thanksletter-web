import { canvasFont, cssToken, wrapText } from '@/shared/lib/canvas-image';

import { PAPER_SIZE, type PaperBg, type PaperPaint } from '../model/paper';
import {
  AUTHOR,
  type Bounds,
  imageScale,
  type LaidNote,
  layoutNote,
  MARGIN,
  paperBounds,
  type PaperImage,
  TITLE,
} from './paper-image-layout';

type Token = [name: string, fallback: string];
type Paint = { fill: Token; ink: Token; alpha: number; wash?: [Token, Token, Token, number] };

const UNIT = 28;
const FADE = 48;
const WASH_DEGREES = 160;

const PAINTS: Record<PaperPaint, Paint> = {
  cream: { fill: ['--paper-bg', '#fffdf8'], ink: ['--paper-dot', '#ece6da'], alpha: 1 },
  white: { fill: ['--white', '#fff'], ink: ['--ink', '#191f28'], alpha: 0.09 },
  blush: { fill: ['--paper-blush', '#fff6f7'], ink: ['--red', '#f04452'], alpha: 0.12 },
  peach: { fill: ['--paper-peach', '#fff6ef'], ink: ['--paper-ink-peach', '#e88040'], alpha: 0.13 },
  lemon: { fill: ['--paper-lemon', '#fffbea'], ink: ['--paper-ink-lemon', '#c29600'], alpha: 0.14 },
  mint: { fill: ['--paper-mint', '#f2faf6'], ink: ['--tone-2-ink', '#03a05f'], alpha: 0.12 },
  sky: { fill: ['--paper-sky', '#f3f8ff'], ink: ['--blue', '#3182f6'], alpha: 0.12 },
  lavender: {
    fill: ['--paper-lavender', '#f7f4ff'],
    ink: ['--tone-3-ink', '#7353ea'],
    alpha: 0.12,
  },
  sunset: {
    fill: ['--paper-sunset', '#fff4ef'],
    ink: ['--paper-ink-peach', '#e88040'],
    alpha: 0.12,
    wash: [
      ['--paper-sunset-1', '#fff7e8'],
      ['--paper-sunset-2', '#ffece9'],
      ['--paper-sunset-3', '#fbe9f3'],
      0.5,
    ],
  },
  dawn: {
    fill: ['--paper-dawn', '#f1f5ff'],
    ink: ['--paper-ink-indigo', '#6366f1'],
    alpha: 0.11,
    wash: [
      ['--paper-dawn-1', '#eef6ff'],
      ['--paper-dawn-2', '#f1efff'],
      ['--paper-dawn-3', '#fbf0fa'],
      0.55,
    ],
  },
};

const NOTE_FILLS: Record<string, Token> = {
  yellow: ['--note-yellow', '#fff4b8'],
  pink: ['--note-pink', '#ffdde3'],
  blue: ['--note-blue', '#dcebff'],
  green: ['--note-green', '#dcf5e3'],
  purple: ['--note-purple', '#ebe2ff'],
  white: ['--white', '#fff'],
};

const PLAIN_INKS: Record<string, Token> = {
  yellow: ['--note-ink-yellow', '#b7791f'],
  pink: ['--note-ink-pink', '#d6336c'],
  blue: ['--note-ink-blue', '#1b64da'],
  green: ['--note-ink-green', '#2b8a3e'],
  purple: ['--note-ink-purple', '#6741d9'],
};

const INK: Token = ['--ink', '#191f28'];
const INK_SOFT: Token = ['--ink-2', '#4e5968'];
const token = ([name, fallback]: Token) => cssToken(name, fallback);

function drawWash(
  context: CanvasRenderingContext2D,
  wash: NonNullable<Paint['wash']>,
  area: Bounds,
) {
  const angle = (WASH_DEGREES * Math.PI) / 180;
  const dirX = Math.sin(angle);
  const dirY = -Math.cos(angle);
  const half = (Math.abs(PAPER_SIZE.width * dirX) + Math.abs(PAPER_SIZE.height * dirY)) / 2;
  const centerX = PAPER_SIZE.width / 2;
  const centerY = PAPER_SIZE.height / 2;
  const gradient = context.createLinearGradient(
    centerX - dirX * half,
    centerY - dirY * half,
    centerX + dirX * half,
    centerY + dirY * half,
  );
  gradient.addColorStop(0, token(wash[0]));
  gradient.addColorStop(wash[3], token(wash[1]));
  gradient.addColorStop(1, token(wash[2]));
  context.fillStyle = gradient;
  context.fillRect(area.left, area.top, area.width, area.height);
}

function drawPattern(context: CanvasRenderingContext2D, pattern: PaperBg['pattern'], area: Bounds) {
  const right = area.left + area.width;
  const bottom = area.top + area.height;
  const step = pattern === 'lined' ? UNIT * 1.3 : UNIT;
  const startX = Math.floor(area.left / step) * step;
  const startY = Math.floor(area.top / step) * step;
  if (pattern === 'dots') {
    context.beginPath();
    for (let y = startY; y < bottom; y += step) {
      for (let x = startX; x < right; x += step) {
        context.moveTo(x + step / 2 + 1.2, y + step / 2);
        context.arc(x + step / 2, y + step / 2, 1.2, 0, Math.PI * 2);
      }
    }
    context.fill();
    return;
  }
  for (let y = startY; y < bottom; y += step) {
    context.fillRect(area.left, pattern === 'lined' ? y + step - 1 : y, area.width, 1);
  }
  if (pattern !== 'grid') return;
  for (let x = startX; x < right; x += step) context.fillRect(x, area.top, 1, area.height);
}

function drawTexture(context: CanvasRenderingContext2D, texture: HTMLImageElement, area: Bounds) {
  const fill = context.createPattern(texture, 'repeat');
  if (!fill) return;
  context.fillStyle = fill;
  context.fillRect(area.left, area.top, area.width, area.height);
}

function drawBackground(
  context: CanvasRenderingContext2D,
  background: PaperBg,
  area: Bounds,
  texture: HTMLImageElement | null,
) {
  const paint = PAINTS[background.paint] ?? PAINTS.cream;
  context.fillStyle = token(paint.fill);
  context.fillRect(area.left, area.top, area.width, area.height);
  if (paint.wash) drawWash(context, paint.wash, area);
  if (texture) {
    drawTexture(context, texture, area);
    return;
  }
  if (background.pattern === 'plain') return;
  context.save();
  context.globalAlpha = paint.alpha;
  context.fillStyle = token(paint.ink);
  drawPattern(context, background.pattern, area);
  context.restore();
}

function drawTitle(context: CanvasRenderingContext2D, title: string, area: Bounds) {
  context.font = canvasFont(TITLE.weight, TITLE.size);
  context.fillStyle = token(INK);
  context.textAlign = 'left';
  const [line = ''] = wrapText(context, title, area.width - MARGIN * 2);
  context.fillText(
    line,
    area.left + MARGIN,
    area.top + MARGIN / 2 + (TITLE.lineHeight - TITLE.size) / 2,
  );
}

function transparent(color: string) {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1];
  if (!hex) return 'rgba(255, 255, 255, 0)';
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
  const [red, green, blue] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16));
  return `rgba(${red}, ${green}, ${blue}, 0)`;
}

function fadeText(
  context: CanvasRenderingContext2D,
  fill: string,
  left: number,
  bottom: number,
  width: number,
) {
  const gradient = context.createLinearGradient(0, bottom - FADE, 0, bottom);
  gradient.addColorStop(0, transparent(fill));
  gradient.addColorStop(1, fill);
  context.fillStyle = gradient;
  context.fillRect(left, bottom - FADE, width, FADE);
}

function drawNote(context: CanvasRenderingContext2D, laid: LaidNote, scale: number) {
  const { note, plain, width, height, pad } = laid;
  const color = note.color ?? 'yellow';
  const fill = token(NOTE_FILLS[color] ?? NOTE_FILLS.yellow);
  context.save();
  context.translate(laid.centerX, laid.centerY);
  context.rotate(laid.angle);
  const left = -width / 2;
  const top = -height / 2;
  if (!plain) {
    context.save();
    context.shadowColor = 'rgba(25, 31, 40, 0.12)';
    context.shadowBlur = 20 * scale;
    context.shadowOffsetY = 8 * scale;
    context.fillStyle = fill;
    context.beginPath();
    context.roundRect(left, top, width, height, 4);
    context.fill();
    context.restore();
  }
  context.font = laid.font;
  context.textAlign = 'left';
  context.fillStyle = token((plain && PLAIN_INKS[color]) || INK);
  const textTop = top + pad.top;
  context.save();
  context.beginPath();
  context.rect(left, textTop, width, laid.textHeight);
  context.clip();
  laid.lines.forEach((line, index) => {
    const lineTop = textTop + index * laid.lineHeight;
    context.fillText(line, left + pad.side, lineTop + (laid.lineHeight - laid.size) / 2);
  });
  context.restore();
  if (laid.clipped && !plain) fadeText(context, fill, left, textTop + laid.textHeight, width);
  context.font = canvasFont(AUTHOR.weight, AUTHOR.size);
  context.textAlign = 'right';
  context.fillStyle = token(INK_SOFT);
  const authorTop = top + height - pad.bottom - AUTHOR.lineHeight;
  context.fillText(
    note.author,
    -left - pad.side,
    authorTop + (AUTHOR.lineHeight - AUTHOR.size) / 2,
  );
  context.restore();
}

export function drawPaperImage(paper: PaperImage, texture: HTMLImageElement | null = null) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context || paper.notes.length === 0) return null;
  const notes = paper.notes.map((note) => layoutNote(context, note));
  context.font = canvasFont(TITLE.weight, TITLE.size);
  const area = paperBounds(notes, context.measureText(paper.title).width + MARGIN * 2);
  const scale = imageScale(area);
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  context.scale(scale, scale);
  context.translate(-area.left, -area.top);
  context.textBaseline = 'top';
  drawBackground(context, paper.background, area, texture);
  drawTitle(context, paper.title, area);
  notes.forEach((laid) => drawNote(context, laid, scale));
  return canvas;
}
