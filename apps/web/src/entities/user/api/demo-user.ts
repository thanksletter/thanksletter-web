'use client';

import { claimLegacyValues, clearMemberLists } from '@/shared/lib/member-store';
import {
  readSavedUser,
  readUid,
  readUserSeq,
  type SessionUser,
  USER_KEY,
} from '@/shared/lib/session-user';

import { SUSPENSION_KEY, write } from './session-storage';

export { readUid, readUserSeq };

const DEFAULT_NAME = '채원';

export const isSignedIn = () => readSavedUser() !== null;

export const readUser = (): SessionUser => readSavedUser() ?? { name: DEFAULT_NAME };

export const saveUser = (
  name: string,
  userSeq: number | null = readUserSeq() ?? null,
  uid: string | null = readUid() ?? null,
) => {
  claimLegacyValues();
  if ((readUserSeq() ?? null) !== userSeq) clearMemberLists();
  write(
    localStorage,
    USER_KEY,
    JSON.stringify({ name, userSeq: userSeq ?? undefined, uid: uid ?? undefined }),
  );
};

export function clearUser() {
  claimLegacyValues();
  write(localStorage, USER_KEY, null);
  write(localStorage, SUSPENSION_KEY, null);
}
