import type { Letter } from '../model/letter';
import { DELETED_USER, noteDate, noteDateTime, notePages } from './note-paging';

type SentSummary = {
  noteSeq: number;
  recipientUserSeq: number;
  recipientNickname: string | null;
  preview: string;
  sentAt: string;
  readAt: string | null;
};

export const sentQuery = (userId: string) => notePages<SentSummary>(userId, 'sent');

export const sentLetter = (note: SentSummary, userName: string): Letter => ({
  code: String(note.noteSeq),
  from: { name: userName, self: true },
  to: { name: note.recipientNickname ?? DELETED_USER, uid: String(note.recipientUserSeq) },
  body: note.preview,
  date: noteDate(note.sentAt),
  status: note.readAt ? 'read' : 'unread',
  readAt: note.readAt ? noteDateTime(note.readAt) : undefined,
});
