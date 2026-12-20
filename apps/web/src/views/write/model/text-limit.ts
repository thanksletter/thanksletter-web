export const BODY_LIMIT = 1000;
export const SIGN_LIMIT = 10;

const clampSign = (text: string) => [...text.trim()].slice(0, SIGN_LIMIT).join('').trim();

export const signOf = (text: string | undefined, userName: string) =>
  clampSign(text ?? '') || clampSign(userName);
