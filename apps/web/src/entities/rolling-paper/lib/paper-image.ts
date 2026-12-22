import { canvasFont, downloadCanvas, loadCanvasFonts } from '@/shared/lib/canvas-image';

import { drawPaperImage } from './paper-image-draw';
import type { PaperImage } from './paper-image-layout';
import { loadPaperTexture } from './paper-texture';

export async function savePaperImage(paper: PaperImage, fileName: string) {
  const text = [paper.title, ...paper.notes.flatMap((note) => [note.text, note.author])].join('');
  const [texture] = await Promise.all([
    loadPaperTexture(paper.background.pattern),
    loadCanvasFonts([canvasFont(400, 15), canvasFont(700, 13)], text),
  ]);
  const canvas = drawPaperImage(paper, texture);
  if (!canvas) throw new Error('image');
  await downloadCanvas(canvas, fileName);
}
