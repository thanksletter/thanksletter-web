import { readUserSeq } from './session-user';
import { readJSON, writeJSON } from './store';

export const FRIENDS_KEY = 'thanksletter.demo.friends.v5';
export const BLOCKED_KEY = 'thanksletter.demo.blocked';

const MEMBER_PREFIX = 'thanksletter.member';
const CLAIMED_KEY = 'thanksletter.legacy-claimed';
const CLAIM_DONE = 'done';

const MEMBER_LEGACY = {
  status: 'thanksletter.demo.status',
  'friend-memo': 'thanksletter.demo.friend-memo',
} as const;

type MemberName = keyof typeof MEMBER_LEGACY | 'server-status' | 'server-fields' | 'saved-memo';

const memberKey = (name: string, userSeq: number) => `${MEMBER_PREFIX}.${userSeq}.${name}`;

function moveValue(from: string, to: string) {
  const saved = localStorage.getItem(from);
  if (saved === null) return;
  if (localStorage.getItem(to) === null) localStorage.setItem(to, saved);
  localStorage.removeItem(from);
}

export function claimLegacyValues() {
  try {
    const claimed = localStorage.getItem(CLAIMED_KEY);
    if (claimed === CLAIM_DONE) return;
    const userSeq = readUserSeq();
    if (claimed !== null && claimed !== String(userSeq)) return;
    if (userSeq === undefined) {
      localStorage.setItem(CLAIMED_KEY, CLAIM_DONE);
      return;
    }
    localStorage.setItem(CLAIMED_KEY, String(userSeq));
    Object.entries(MEMBER_LEGACY).forEach(([name, key]) =>
      moveValue(key, memberKey(name, userSeq)),
    );
    localStorage.setItem(CLAIMED_KEY, CLAIM_DONE);
  } catch {
    return;
  }
}

export function isWaitingForOwner(key: string, userSeq = readUserSeq()) {
  const claimed = localStorage.getItem(CLAIMED_KEY);
  if (claimed === null || claimed === CLAIM_DONE || claimed === String(userSeq)) return false;
  return Object.values<string>(MEMBER_LEGACY).includes(key);
}

const isClaiming = (userSeq: number) => localStorage.getItem(CLAIMED_KEY) === String(userSeq);

export function readMemberValue<T>(name: MemberName, fallback: () => T): T {
  claimLegacyValues();
  const userSeq = readUserSeq();
  if (userSeq === undefined) return fallback();
  const legacy = name in MEMBER_LEGACY ? MEMBER_LEGACY[name as keyof typeof MEMBER_LEGACY] : null;
  return readJSON(memberKey(name, userSeq), () =>
    legacy && isClaiming(userSeq) ? readJSON(legacy, fallback) : fallback(),
  );
}

export function writeMemberValue(name: MemberName, value: unknown) {
  claimLegacyValues();
  const userSeq = readUserSeq();
  return userSeq !== undefined && writeJSON(memberKey(name, userSeq), value);
}

function removeKeys(findKeys: () => string[]) {
  try {
    findKeys().forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
}

export const clearMemberLists = () => removeKeys(() => [FRIENDS_KEY, BLOCKED_KEY]);

export function clearMemberValues(userSeq = readUserSeq()) {
  if (userSeq === undefined) return;
  const prefix = `${MEMBER_PREFIX}.${userSeq}.`;
  removeKeys(() => Object.keys(localStorage).filter((key) => key.startsWith(prefix)));
}
