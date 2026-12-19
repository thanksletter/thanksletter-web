import type { LetterPerson } from '../model/letter';
import { DELETED_USER, notePages } from './note-paging';

type TrashSummary = {
  noteSeq: number;
  senderUserSeq: number;
  senderNickname: string | null;
  preview: string;
  receivedAt: string;
  trashedAt: string;
  permanentDeleteAt: string;
};

export type TrashEntry = { code: string; from: LetterPerson; body: string; daysLeft: number };

const DAY = 24 * 60 * 60 * 1000;

export const trashQuery = (userId: string) => notePages<TrashSummary>(userId, 'trash');

export const trashEntry = (note: TrashSummary, now = Date.now()): TrashEntry => ({
  code: String(note.noteSeq),
  from: { name: note.senderNickname ?? DELETED_USER, uid: String(note.senderUserSeq) },
  body: note.preview,
  daysLeft: Math.max(1, Math.ceil((Date.parse(note.permanentDeleteAt) - now) / DAY)),
});
