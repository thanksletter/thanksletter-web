import { groupOf, MINE, type PaperOwner, storedPaper } from '@/entities/rolling-paper';

export function ownerOf(key: string): PaperOwner | null {
  const stored = storedPaper(key);
  if (!stored) return null;
  if (key === MINE) return { key, name: '', tone: 4 };
  return { key, name: stored.name, tone: 2, group: groupOf(stored) };
}
