import { readJSON, writeJSON } from '@/shared/lib/store';

export type BlockedPerson = { id: string; name: string; date: string; uid?: string };

const BLOCKED_KEY = 'thanksletter.demo.blocked';

const DEFAULT_BLOCKED: BlockedPerson[] = [
  { id: 'b1', name: '김하늘', date: '12월 21일' },
  { id: 'b2', name: '이서준', date: '12월 3일' },
];

export function readBlocked() {
  return readJSON<BlockedPerson[]>(BLOCKED_KEY, () => DEFAULT_BLOCKED, Array.isArray);
}

export function saveBlocked(people: BlockedPerson[]) {
  writeJSON(BLOCKED_KEY, people);
}

export function block(person: BlockedPerson) {
  const next = [person, ...readBlocked().filter((item) => item.id !== person.id)];
  writeJSON(BLOCKED_KEY, next);
  return next;
}

export function unblock(id: string) {
  const next = readBlocked().filter((item) => item.id !== id);
  writeJSON(BLOCKED_KEY, next);
  return next;
}
