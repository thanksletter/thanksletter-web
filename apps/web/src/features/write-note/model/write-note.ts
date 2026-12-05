import { type RollingNote, savePaper, THIS_YEAR } from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';

type NoteFields = {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: string;
  style: string;
  size: string;
};

type ComposeInput = { paper: RollingNote[]; editing: RollingNote | null; fields: NoteFields };

export function composeNote({ paper, editing, fields }: ComposeInput) {
  const savedId = editing?.id ?? `n-${Date.now()}`;
  const next = editing
    ? paper.map((note) => (note.id === editing.id ? { ...note, ...fields } : note))
    : [
        ...paper,
        {
          id: savedId,
          author: readUser().name,
          ...fields,
          tilt: Math.round(Math.random() * 6 - 3),
        },
      ];
  const message = editing
    ? '포스트잇을 수정했어요.'
    : '포스트잇을 붙였어요. 누르면 옮기고, 크기를 변경하고 회전할 수 있어요.';
  return { savedId, next, message };
}

export const saveNotes = (owner: string, next: RollingNote[]) => savePaper(owner, THIS_YEAR, next);
