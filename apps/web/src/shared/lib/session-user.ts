import { readJSON } from './store';

export const USER_KEY = 'thanksletter.demo.user';

export type SessionUser = { name: string; userSeq?: number };

export function readSavedUser() {
  const saved = readJSON<SessionUser | null>(USER_KEY, () => null);
  return saved?.name ? saved : null;
}

export const readUserSeq = () => readSavedUser()?.userSeq;
