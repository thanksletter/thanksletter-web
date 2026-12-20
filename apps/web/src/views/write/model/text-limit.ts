export const BODY_LIMIT = 1000;
export const SIGN_LIMIT = 10;

export const textLength = (text: string) => [...text].length;

const clampSign = (text: string) => [...text.trim()].slice(0, SIGN_LIMIT).join('').trim();

export const signOf = (text: string | undefined, userName: string) =>
  clampSign(text ?? '') || clampSign(userName);

export function clampBody(text: string, caret = text.length) {
  const overflow = textLength(text) - BODY_LIMIT;
  if (overflow <= 0) return text;
  const head = [...text.slice(0, caret)];
  return head.slice(0, Math.max(0, head.length - overflow)).join('') + text.slice(caret);
}

export const bodyMaxLength = (text: string) => BODY_LIMIT + text.length - textLength(text);
