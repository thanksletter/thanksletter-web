import { readJSON, writeJSON } from '@/shared/lib/store';

const SEEN_KEY = 'thanksletter.demo.paper-seen';
const DEFAULT_SEEN = ['n1', 'n2', 'n4', 'p1', 'p2'];

export function readSeen() {
  return readJSON<string[]>(SEEN_KEY, () => DEFAULT_SEEN);
}

export function markSeen(ids: string[]) {
  const seen = new Set([...readSeen(), ...ids]);
  writeJSON(SEEN_KEY, [...seen]);
}
