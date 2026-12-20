import { readUserSeq } from '@/entities/user';

import type { NoteSize, NoteStyle } from './constants';
import type { DraftBox } from './use-editor-draft';

const NOTE_DRAFT_KEY = 'thanksletter.demo.note-draft';

export type NoteDraft = {
  noteId: string | null;
  box: DraftBox;
  tilt: number;
  text: string;
  color: string;
  style: NoteStyle;
  size: NoteSize;
};

type SavedDraft = NoteDraft & { paperId: string; userSeq?: number };

export function saveNoteDraft(paperId: string, draft: NoteDraft) {
  const saved: SavedDraft = { ...draft, paperId, userSeq: readUserSeq() };
  try {
    sessionStorage.setItem(NOTE_DRAFT_KEY, JSON.stringify(saved));
  } catch {
    return;
  }
}

export function readNoteDraft(paperId: string): NoteDraft | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(NOTE_DRAFT_KEY) ?? 'null') as SavedDraft | null;
    return saved?.paperId === paperId && saved.userSeq === readUserSeq() ? saved : null;
  } catch {
    return null;
  }
}

export function clearNoteDraft() {
  try {
    sessionStorage.removeItem(NOTE_DRAFT_KEY);
  } catch {
    return;
  }
}
