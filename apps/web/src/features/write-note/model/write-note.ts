import {
  createPostIt,
  type RollingNote,
  type StoredPaper,
  updatePostIt,
} from '@/entities/rolling-paper';
import { readUser, readUserSeq } from '@/entities/user';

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

export type SaveInput = { paper: StoredPaper; editing: RollingNote | null; fields: NoteFields };

export async function saveNote({ paper, editing, fields }: SaveInput) {
  if (editing) {
    const note = { ...editing, ...fields };
    await updatePostIt(note.id, note);
    return { note, message: '포스트잇을 수정했어요.' };
  }
  const tilt = Math.round(Math.random() * 6 - 3);
  const target = paper.linkToken ? { shareToken: paper.linkToken } : { paperId: paper.paperId };
  const id = await createPostIt(target, { ...fields, tilt });
  return {
    note: {
      id,
      author: readUser().name,
      authorUserSeq: readUserSeq() ?? null,
      mine: true,
      ...fields,
      tilt,
    },
    message: '포스트잇을 붙였어요. 누르면 옮기고, 크기를 변경하고 회전할 수 있어요.',
  };
}
