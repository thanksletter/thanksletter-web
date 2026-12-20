import { BLOCKED_KEY } from '@/shared/lib/member-store';
import { readJSON, writeJSON } from '@/shared/lib/store';

export type BlockedPerson = { id: string; name: string; date: string; uid?: string };

export function readBlocked() {
  return readJSON<BlockedPerson[]>(BLOCKED_KEY, () => [], Array.isArray);
}

export function saveBlocked(people: BlockedPerson[]) {
  writeJSON(BLOCKED_KEY, people);
}

export function clearBlocked() {
  try {
    localStorage.removeItem(BLOCKED_KEY);
  } catch {
    return;
  }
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
