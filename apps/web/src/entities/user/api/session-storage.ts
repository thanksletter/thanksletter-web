'use client';

export const DEMO_PREFIX = 'thanksletter.demo.';
export const USER_KEY = `${DEMO_PREFIX}user`;
export const VERIFIED_KEY = `${DEMO_PREFIX}verified`;
export const SUSPENSION_KEY = `${DEMO_PREFIX}suspension`;
export const RETURN_KEY = `${DEMO_PREFIX}return`;
export const CHANGE_EVENT = 'thanksletter:demo-session';

export function readJson<T>(storage: Storage, key: string): T | null {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

export function write(storage: Storage, key: string, value: string | null) {
  try {
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
