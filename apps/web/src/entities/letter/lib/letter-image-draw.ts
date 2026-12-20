import {
  layout,
  layoutPhotos,
  type LetterImage,
  PADDING,
  type PhotoFrame,
  SCALE,
  WIDTH,
} from './letter-image-layout';

function token(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

const PHOTO_RADIUS = 10;

function drawPhoto(context: CanvasRenderingContext2D, photo: ImageBitmap, frame: PhotoFrame) {
  const { left, top, width, height } = frame;
  const zoom = Math.max(width / photo.width, height / photo.height);
  const cropWidth = width / zoom;
  const cropHeight = height / zoom;
  const cropLeft = (photo.width - cropWidth) / 2;
  const cropTop = (photo.height - cropHeight) / 2;
  context.save();
  context.beginPath();
  context.roundRect(left, top, width, height, PHOTO_RADIUS);
  context.clip();
  context.drawImage(photo, cropLeft, cropTop, cropWidth, cropHeight, left, top, width, height);
  context.restore();
}

export function drawLetterImage(letter: LetterImage) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return null;
  const blocks = layout(context, letter);
  const photos = letter.photos ?? [];
  const grid = layoutPhotos(photos.length);
  const height =
    PADDING * 2 +
    grid.height +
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
  blocks.forEach((block, order) => {
    if (order === blocks.length - 1) {
      const gridTop = top;
      grid.frames.forEach((frame, index) => {
        const photo = photos[index];
        if (photo) drawPhoto(context, photo, { ...frame, top: gridTop + frame.top });
      });
      top += grid.height;
    }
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
