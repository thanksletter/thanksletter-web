export const CANVAS_FONT = '"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

const FONT_WAIT_MS = 10_000;

export const canvasFont = (weight: number, size: number) => `${weight} ${size}px ${CANVAS_FONT}`;

export function cssToken(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export async function loadCanvasFonts(fonts: string[], text: string) {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  const glyphs = [...new Set(text.replace(/\s/g, ''))].join('') || ' ';
  const loads = [...new Set(fonts)].map((font) =>
    document.fonts.load(font, glyphs).catch(() => []),
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, FONT_WAIT_MS);
  });
  await Promise.race([Promise.all(loads), wait]);
  clearTimeout(timer);
}

function breakWord(context: CanvasRenderingContext2D, word: string, maxWidth: number) {
  const pieces: string[] = [];
  let piece = '';
  Array.from(word).forEach((char) => {
    const next = piece + char;
    if (piece && context.measureText(next).width > maxWidth) {
      pieces.push(piece);
      piece = char;
    } else {
      piece = next;
    }
  });
  pieces.push(piece);
  return pieces;
}

export function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  text.split('\n').forEach((paragraph) => {
    let line = '';
    paragraph
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => {
        const next = line ? `${line} ${word}` : word;
        if (context.measureText(next).width <= maxWidth) {
          line = next;
          return;
        }
        if (line) lines.push(line);
        const pieces = breakWord(context, word, maxWidth);
        lines.push(...pieces.slice(0, -1));
        line = pieces.at(-1) ?? '';
      });
    lines.push(line);
  });
  return lines;
}

export function downloadCanvas(canvas: HTMLCanvasElement, fileName: string) {
  return new Promise<void>((resolve, reject) => {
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
