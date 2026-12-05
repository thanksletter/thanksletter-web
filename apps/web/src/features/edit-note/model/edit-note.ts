import { type RollingNote, savePaper, THIS_YEAR } from '@/entities/rolling-paper';

function saveNotes(owner: string, next: RollingNote[]) {
  savePaper(owner, THIS_YEAR, next);
  return next;
}

export const recolorNote = (owner: string, paper: RollingNote[], noteId: string, color: string) =>
  saveNotes(
    owner,
    paper.map((note) => (note.id === noteId ? { ...note, color } : note)),
  );

export const placeNote = (owner: string, paper: RollingNote[], note: RollingNote) =>
  saveNotes(
    owner,
    paper.map((item) => (item.id === note.id ? note : item)),
  );
