import { readCachedValue, writeCachedValue } from '@/shared/lib/member-store';

export type BlockedPerson = { id: string; name: string; date: string; uid?: string };

export function readBlocked() {
  return readCachedValue<BlockedPerson[]>('blocked', () => [], Array.isArray);
}

export function saveBlocked(people: BlockedPerson[]) {
  writeCachedValue('blocked', people);
}

export function block(person: BlockedPerson) {
  const next = [person, ...readBlocked().filter((item) => item.id !== person.id)];
  writeCachedValue('blocked', next);
  return next;
}

export function unblock(id: string) {
  const next = readBlocked().filter((item) => item.id !== id);
  writeCachedValue('blocked', next);
  return next;
}
