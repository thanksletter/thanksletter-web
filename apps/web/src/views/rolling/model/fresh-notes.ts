import { type RollingNote } from '@/entities/rolling-paper';

export const freshNoteIds = (visible: RollingNote[], mine: boolean, seen: ReadonlySet<string>) =>
  new Set(
    mine ? visible.filter((note) => !seen.has(note.id) && !note.mine).map((note) => note.id) : [],
  );
