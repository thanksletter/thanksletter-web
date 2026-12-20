import { movePostIt, type RollingNote, updatePostIt } from '@/entities/rolling-paper';

export async function recolorNote(note: RollingNote, color: string) {
  const next = { ...note, color };
  await updatePostIt(note.id, next);
  return next;
}

export async function placeNote(before: RollingNote, note: RollingNote) {
  const resized = before.width !== note.width || before.height !== note.height;
  const moved = before.x !== note.x || before.y !== note.y || before.tilt !== note.tilt;
  await Promise.all([
    resized ? updatePostIt(note.id, note) : undefined,
    moved ? movePostIt(note.id, note) : undefined,
  ]);
}
