import { movePostIt, type RollingNote, updatePostIt } from '@/entities/rolling-paper';

const savedPlacements = new WeakMap<object, RollingNote>();

export const savedPlacementOf = (error: unknown, before: RollingNote) =>
  (error instanceof Object && savedPlacements.get(error)) || before;

const sizeOf = ({ width, height }: RollingNote) => ({ width, height });

const layoutOf = ({ x, y, tilt }: RollingNote) => ({ x, y, tilt });

export async function recolorNote(note: RollingNote, color: string) {
  const next = { ...note, color };
  await updatePostIt(note.id, next);
  return next;
}

export async function placeNote(before: RollingNote, note: RollingNote) {
  const resized = before.width !== note.width || before.height !== note.height;
  const moved = before.x !== note.x || before.y !== note.y || before.tilt !== note.tilt;
  const [size, layout] = await Promise.allSettled([
    resized ? updatePostIt(note.id, note) : undefined,
    moved ? movePostIt(note.id, note) : undefined,
  ]);
  const failed = [size, layout].find((result) => result.status === 'rejected');
  if (!failed) return;
  const saved = { ...before };
  if (resized && size.status === 'fulfilled') Object.assign(saved, sizeOf(note));
  if (moved && layout.status === 'fulfilled') Object.assign(saved, layoutOf(note));
  const reason: unknown = failed.reason;
  if (reason instanceof Object) savedPlacements.set(reason, saved);
  throw reason;
}
