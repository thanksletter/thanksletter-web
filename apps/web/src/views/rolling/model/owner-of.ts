import { groupOf, MINE, type PaperOwner, type StoredPaper } from '@/entities/rolling-paper';

export function ownerOf(stored: StoredPaper | null): PaperOwner | null {
  if (!stored) return null;
  if (stored.key === MINE) return { key: stored.key, name: '', tone: 4 };
  return { key: stored.key, name: stored.name, tone: 2, group: groupOf(stored) };
}
