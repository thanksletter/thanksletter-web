import { readUserSeq } from './session-user';
import { readJSON, writeJSON } from './store';

const MEMBER_PREFIX = 'thanksletter.member';
const CACHED_PREFIX = 'thanksletter.cached';
const CLAIMED_KEY = 'thanksletter.legacy-claimed';

const MEMBER_LEGACY = {
  status: 'thanksletter.demo.status',
  'friend-memo': 'thanksletter.demo.friend-memo',
} as const;

const CACHED_LEGACY = {
  friends: 'thanksletter.demo.friends.v5',
  blocked: 'thanksletter.demo.blocked',
} as const;

type MemberName = keyof typeof MEMBER_LEGACY;
type CachedName = keyof typeof CACHED_LEGACY | 'server-status';

const memberKey = (name: string, userSeq: number) => `${MEMBER_PREFIX}.${userSeq}.${name}`;

const cachedKey = (name: string, userSeq = readUserSeq()) =>
  `${CACHED_PREFIX}.${userSeq ?? 'guest'}.${name}`;

function moveValue(from: string, to: string) {
  const saved = localStorage.getItem(from);
  if (saved === null) return;
  localStorage.setItem(to, saved);
  localStorage.removeItem(from);
}

export function claimLegacyValues() {
  try {
    if (localStorage.getItem(CLAIMED_KEY) !== null) return;
    const userSeq = readUserSeq();
    localStorage.setItem(CLAIMED_KEY, '1');
    if (userSeq === undefined) {
      Object.values(CACHED_LEGACY).forEach((key) => localStorage.removeItem(key));
      return;
    }
    Object.entries(MEMBER_LEGACY).forEach(([name, key]) =>
      moveValue(key, memberKey(name, userSeq)),
    );
    Object.entries(CACHED_LEGACY).forEach(([name, key]) =>
      moveValue(key, cachedKey(name, userSeq)),
    );
  } catch {
    return;
  }
}

export function readMemberValue<T>(name: MemberName, fallback: () => T): T {
  claimLegacyValues();
  const userSeq = readUserSeq();
  return userSeq === undefined ? fallback() : readJSON(memberKey(name, userSeq), fallback);
}

export function writeMemberValue(name: MemberName, value: unknown) {
  claimLegacyValues();
  const userSeq = readUserSeq();
  return userSeq !== undefined && writeJSON(memberKey(name, userSeq), value);
}

export function readCachedValue<T>(
  name: CachedName,
  fallback: () => T,
  validate?: (value: unknown) => boolean,
): T {
  claimLegacyValues();
  return readJSON(cachedKey(name), fallback, validate);
}

export function writeCachedValue(name: CachedName, value: unknown) {
  claimLegacyValues();
  return writeJSON(cachedKey(name), value);
}

function removeKeys(prefix: string) {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
}

export const clearCachedValues = () => removeKeys(`${CACHED_PREFIX}.`);

export function clearMemberValues() {
  const userSeq = readUserSeq();
  if (userSeq !== undefined) removeKeys(`${MEMBER_PREFIX}.${userSeq}.`);
}
