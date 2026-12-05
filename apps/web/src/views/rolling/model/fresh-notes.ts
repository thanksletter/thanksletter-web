import { type RollingNote } from '@/entities/rolling-paper';

export const freshNoteIds = (
  visible: RollingNote[],
  mine: boolean,
  seen: ReadonlySet<string>,
  name: string,
) =>
  new Set(
    mine
      ? visible.filter((note) => !seen.has(note.id) && note.author !== name).map((note) => note.id)
      : [],
  );
