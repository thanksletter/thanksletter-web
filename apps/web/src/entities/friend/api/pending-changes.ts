import { readUserSeq } from '@/shared/lib/session-user';
import { readJSON, writeJSON } from '@/shared/lib/store';

const PENDING_PREFIX = 'thanksletter.friends.pending.';
const HOLD_MS = 60 * 1000;
const KEEP_MS = 60 * 60 * 1000;

type PendingEntry = { held: boolean; at: number };

const isEntry = (value: unknown) =>
  typeof value === 'object' && value !== null && typeof (value as PendingEntry).at === 'number';

const userPart = () => `${readUserSeq() ?? ''}.`;

const keyOf = (change: string) => `${PENDING_PREFIX}${change}`;

function remove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    return;
  }
}

function readEntry(change: string, now = Date.now()) {
  const key = keyOf(change);
  const entry = readJSON<PendingEntry | null>(key, () => null, isEntry);
  if (entry && now - entry.at < (entry.held ? HOLD_MS : KEEP_MS)) return entry;
  if (entry) remove(key);
  return null;
}

export const friendChange = (friendId: string) => `${userPart()}friend:${friendId}`;

export const requestChange = (requestId: string) => `${userPart()}request:${requestId}`;

export const holdChange = (change: string) =>
  writeJSON(keyOf(change), { held: true, at: Date.now() });

export const undoChange = (change: string) => remove(keyOf(change));

export const settleChange = (change: string) =>
  writeJSON(keyOf(change), { held: false, at: Date.now() });

export function trackChanges() {
  const startedAt = Date.now();
  return (change: string) => {
    const entry = readEntry(change);
    return Boolean(entry && (entry.held || entry.at >= startedAt));
  };
}

function storedChanges() {
  const prefix = `${PENDING_PREFIX}${userPart()}`;
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .map((key) => key.slice(PENDING_PREFIX.length));
  } catch {
    return [];
  }
}

export function settleMissing(present: ReadonlySet<string>, startedAt: number) {
  storedChanges().forEach((change) => {
    if (present.has(change)) return;
    const entry = readEntry(change);
    if (entry?.held && entry.at < startedAt) settleChange(change);
  });
}
