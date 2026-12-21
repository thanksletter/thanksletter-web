import type { QueryClient } from '@tanstack/react-query';

import { type NoteBox, noteKeys } from './note-keys';

export async function refreshNoteBoxes(client: QueryClient, userId: string, boxes: NoteBox[]) {
  await Promise.all(
    boxes.map(async (box) => {
      const queryKey = noteKeys.box(userId, box);
      await client.cancelQueries({ queryKey: [...queryKey, 'search'] });
      await client.invalidateQueries({ queryKey });
    }),
  );
}

type SenderNote = { noteSeq: number; senderUserSeq: number };

const isPageList = (data: unknown): data is { pages: SenderNote[][] } =>
  typeof data === 'object' && data !== null && Array.isArray((data as { pages?: unknown }).pages);

export function cachedSenderOf(client: QueryClient, userId: string, code: string) {
  const notes = client
    .getQueriesData({ queryKey: noteKeys.box(userId, 'received') })
    .flatMap(([, data]) => (isPageList(data) ? data.pages.flat() : []));
  const found = notes.find((note) => String(note.noteSeq) === code);
  return found ? String(found.senderUserSeq) : undefined;
}
