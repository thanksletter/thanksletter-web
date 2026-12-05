import { drawLetterImage } from './letter-image-draw';
import { type LetterImage } from './letter-image-layout';

export function saveLetterImage(letter: LetterImage, fileName: string) {
  return new Promise<void>((resolve, reject) => {
    const canvas = drawLetterImage(letter);
    if (!canvas) {
      reject(new Error('image'));
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('image'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, 'image/png');
  });
}
