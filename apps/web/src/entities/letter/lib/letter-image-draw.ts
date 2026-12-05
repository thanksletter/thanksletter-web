import { layout, type LetterImage, PADDING, SCALE, WIDTH } from './letter-image-layout';

function token(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function drawLetterImage(letter: LetterImage) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return null;
  const blocks = layout(context, letter);
  const height =
    PADDING * 2 +
    blocks.reduce((sum, block) => sum + block.gap + block.lines.length * block.lineHeight, 0);

  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  context.scale(SCALE, SCALE);

  const paper = context.createLinearGradient(0, 0, 0, 320);
  paper.addColorStop(0, token('--gift-from', '#ffe1e6'));
  paper.addColorStop(1, token('--gift-paper', '#fff8f6'));
  context.fillStyle = paper;
  context.fillRect(0, 0, WIDTH, height);

  const ink = token('--gift-ink', '#3a1f24');
  const soft = token('--gift-ink-soft', '#8a3b48');
  context.textBaseline = 'top';
  let top = PADDING;
  blocks.forEach((block) => {
    top += block.gap;
    context.font = block.font;
    context.fillStyle = block.soft ? soft : ink;
    block.lines.forEach((line) => {
      context.fillText(line, PADDING, top + (block.lineHeight - block.size) / 2);
      top += block.lineHeight;
    });
  });
  return canvas;
}
