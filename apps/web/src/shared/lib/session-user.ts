import { readJSON } from './store';

export const USER_KEY = 'thanksletter.demo.user';

export type SessionUser = { name: string; userSeq?: number; uid?: string };

export function readSavedUser() {
  const saved = readJSON<SessionUser | null>(USER_KEY, () => null);
  return saved?.name ? saved : null;
}

export const readUserSeq = () => readSavedUser()?.userSeq;

export const readUid = () => readSavedUser()?.uid;
