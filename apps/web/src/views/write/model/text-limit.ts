export const BODY_LIMIT = 1000;
export const SIGN_LIMIT = 10;

export const textLength = (text: string) => [...text].length;

export const clampBody = (text: string) => [...text].slice(0, BODY_LIMIT).join('');

export const bodyMaxLength = (text: string) => BODY_LIMIT + text.length - textLength(text);
