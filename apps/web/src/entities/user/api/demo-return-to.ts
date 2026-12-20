'use client';

import { readJson, RETURN_KEY, write } from './session-storage';

const RETURN_TTL = 30 * 60 * 1000;

export const setReturnTo = (url: string) =>
  write(sessionStorage, RETURN_KEY, JSON.stringify({ url, savedAt: Date.now() }));

export const clearReturnTo = () => write(sessionStorage, RETURN_KEY, null);

export function takeReturnTo() {
  const url = peekReturnTo();
  clearReturnTo();
  return url;
}

export function peekReturnTo() {
  const saved = readJson<{ url: string; savedAt: number }>(sessionStorage, RETURN_KEY);
  if (!saved?.url || Date.now() - saved.savedAt > RETURN_TTL) return null;
  try {
    const url = new URL(saved.url, location.href);
    const isSameSite = url.origin === location.origin && !url.pathname.startsWith('//');
    return isSameSite ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}
