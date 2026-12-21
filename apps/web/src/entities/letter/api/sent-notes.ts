import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import type { Letter } from '../model/letter';
import { DELETED_USER, noteDate, noteDateTime, notePages, noteSearchPages } from './note-paging';

type SentSummary = {
  noteSeq: number;
  recipientUserSeq: number;
  recipientNickname: string | null;
  preview: string;
  sentAt: string;
  readAt: string | null;
};

type SentDetail = Omit<SentSummary, 'preview'> & {
  content: string;
  signature: string;
  photos: { fileId: string; url: string }[];
};

export const sentQuery = (userId: string) => notePages<SentSummary>(userId, 'sent');

export const sentSearchQuery = (userId: string, keyword: string) =>
  noteSearchPages<SentSummary>(userId, 'sent', keyword);

export const sentLetter = (note: SentSummary, userName: string): Letter => ({
  code: String(note.noteSeq),
  from: { name: userName, self: true },
  to: { name: note.recipientNickname ?? DELETED_USER, uid: String(note.recipientUserSeq) },
  body: note.preview,
  date: noteDate(note.sentAt),
  status: note.readAt ? 'read' : 'unread',
  readAt: note.readAt ? noteDateTime(note.readAt) : undefined,
});

export async function fetchSentLetter(
  code: string,
  name: string,
  signal: AbortSignal,
): Promise<Letter> {
  const note = readData(
    await http.get(`/api/notes/sent/${code}`, { signal }).json<Payload<SentDetail>>(),
  );
  return {
    ...sentLetter({ ...note, preview: note.content }, name),
    sign: note.signature,
    photos: note.photos.map((photo) => photo.url),
  };
}
