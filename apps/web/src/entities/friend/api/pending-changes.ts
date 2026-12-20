import { readJSON, writeJSON } from '@/shared/lib/store';

const PENDING_KEY = 'thanksletter.friends.pending';
const KEEP_MS = 60 * 60 * 1000;

type PendingEntry = { held: boolean; at: number };
type PendingStore = Record<string, PendingEntry>;

const isStore = (value: unknown) => typeof value === 'object' && value !== null;

function readStore(now = Date.now()): PendingStore {
  const store = readJSON<PendingStore>(PENDING_KEY, () => ({}), isStore);
  return Object.fromEntries(Object.entries(store).filter(([, entry]) => now - entry.at < KEEP_MS));
}

function update(change: string, entry: PendingEntry | null) {
  const store = readStore();
  if (entry) store[change] = entry;
  else delete store[change];
  writeJSON(PENDING_KEY, store);
}

export const friendChange = (friendId: string) => `friend:${friendId}`;

export const requestChange = (requestId: string) => `request:${requestId}`;

export const holdChange = (change: string) => update(change, { held: true, at: Date.now() });

export const undoChange = (change: string) => update(change, null);

export const settleChange = (change: string) => update(change, { held: false, at: Date.now() });

export function trackChanges() {
  const startedAt = Date.now();
  return () => {
    const store = readStore();
    return (change: string) => {
      const entry = store[change];
      return Boolean(entry && (entry.held || entry.at >= startedAt));
    };
  };
}
