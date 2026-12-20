export const textLength = (text: string) => [...text].length;

export function clampText(text: string, limit: number, caret = text.length) {
  const overflow = textLength(text) - limit;
  if (overflow <= 0) return text;
  const head = [...text.slice(0, caret)];
  return head.slice(0, Math.max(0, head.length - overflow)).join('') + text.slice(caret);
}
