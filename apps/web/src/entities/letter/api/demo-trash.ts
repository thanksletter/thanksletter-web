import { readJSON, writeJSON } from '@/shared/lib/store';

export type TrashItem = { code: string; deletedAt: number };

const TRASH_KEY = 'thanksletter.demo.trash';
const PURGED_KEY = 'thanksletter.demo.purged';
const DAY = 24 * 60 * 60 * 1000;

const KEEP_DAYS = 30;

const defaultTrash = (): TrashItem[] => [{ code: 'p5Qe', deletedAt: Date.now() - 6 * DAY }];

const read = <T>(key: string, fallback: () => T[]) => readJSON<T[]>(key, fallback, Array.isArray);

function write<T>(key: string, value: T) {
  writeJSON(key, value);
  return value;
}

const readPurged = () => read<string>(PURGED_KEY, () => []);

function purge(codes: string[]) {
  if (codes.length) write(PURGED_KEY, [...new Set([...codes, ...readPurged()])]);
}

export function readTrash() {
  const items = read<TrashItem>(TRASH_KEY, defaultTrash);
  const now = Date.now();
  const expired = items.filter((item) => now - item.deletedAt >= KEEP_DAYS * DAY);
  const kept = items.filter((item) => !expired.includes(item));
  purge(expired.map((item) => item.code));
  return write(TRASH_KEY, kept);
}

export function daysLeft(item: TrashItem) {
  return Math.max(1, Math.ceil((item.deletedAt + KEEP_DAYS * DAY - Date.now()) / DAY));
}

export function removedCodes() {
  return new Set([...readPurged(), ...readTrash().map((item) => item.code)]);
}

export function trashLetter(code: string) {
  const others = readTrash().filter((item) => item.code !== code);
  return write(TRASH_KEY, [{ code, deletedAt: Date.now() }, ...others]);
}

export function restoreLetter(code: string) {
  return write(
    TRASH_KEY,
    readTrash().filter((item) => item.code !== code),
  );
}

export function purgeLetter(code: string) {
  purge([code]);
  return restoreLetter(code);
}

export function emptyTrash() {
  purge(readTrash().map((item) => item.code));
  return write<TrashItem[]>(TRASH_KEY, []);
}
