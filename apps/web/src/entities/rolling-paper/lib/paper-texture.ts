import { PAPER_TEXTURES, type PaperPattern, type PaperTexture } from '../model/paper';

const isTexture = (pattern: PaperPattern): pattern is PaperTexture =>
  (PAPER_TEXTURES as readonly PaperPattern[]).includes(pattern);

export async function loadPaperTexture(pattern: PaperPattern) {
  if (!isTexture(pattern)) return null;
  const image = new Image();
  image.src = `/images/paper/${pattern}.webp`;
  await image.decode();
  return image;
}
