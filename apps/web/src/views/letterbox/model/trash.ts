import { readLetter, readTrash } from '@/entities/letter';

export const SOON_DAYS = 7;

export function collectTrash() {
  return readTrash().flatMap((item) => {
    const letter = readLetter(item.code);
    return letter ? [{ ...item, letter }] : [];
  });
}

export type TrashEntry = ReturnType<typeof collectTrash>[number];
