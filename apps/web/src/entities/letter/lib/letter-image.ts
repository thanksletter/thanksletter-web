import { canvasFont, downloadCanvas, loadCanvasFonts } from '@/shared/lib/canvas-image';

import { drawLetterImage } from './letter-image-draw';
import { type LetterImage } from './letter-image-layout';

export async function saveLetterImage(letter: LetterImage, fileName: string) {
  const text = [letter.date, letter.to, letter.body, letter.sign].join('');
  await loadCanvasFonts([canvasFont(400, 26), canvasFont(700, 30)], text);
  const canvas = drawLetterImage(letter);
  if (!canvas) throw new Error('image');
  await downloadCanvas(canvas, fileName);
}
