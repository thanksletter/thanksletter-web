import type { LetterPerson } from '../model/letter';
import { DELETED_USER, notePages } from './note-paging';

type TrashSummary = {
  noteSeq: number;
  senderUserSeq: number;
  senderNickname: string | null;
  recipientUserSeq: number;
  recipientNickname: string | null;
  sent: boolean;
  preview: string;
  receivedAt: string;
  trashedAt: string;
  permanentDeleteAt: string;
};

export type TrashEntry = {
  code: string;
  person: LetterPerson;
  sent: boolean;
  body: string;
  daysLeft: number;
};

const DAY = 24 * 60 * 60 * 1000;

export const trashQuery = (userId: string) => notePages<TrashSummary>(userId, 'trash');

export const trashEntry = (note: TrashSummary, now = Date.now()): TrashEntry => ({
  code: String(note.noteSeq),
  person: note.sent
    ? { name: note.recipientNickname ?? DELETED_USER, uid: String(note.recipientUserSeq) }
    : { name: note.senderNickname ?? DELETED_USER, uid: String(note.senderUserSeq) },
  sent: note.sent,
  body: note.preview,
  daysLeft: Math.max(1, Math.ceil((Date.parse(note.permanentDeleteAt) - now) / DAY)),
});
