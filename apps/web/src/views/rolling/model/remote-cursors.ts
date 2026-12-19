import type { CursorMessage } from './cursor-channel';

export type RemoteCursor = { userSeq: number; name: string; x: number; y: number; seenAt: number };

export type RemoteCursors = ReadonlyMap<number, RemoteCursor>;

export const NO_CURSORS: RemoteCursors = new Map();

export const CURSOR_STALE_MS = 30_000;

const MAX_NAME_LENGTH = 20;

type CursorFields = { type: 'cursor'; x: number; y: number; name: string };

function cursorFields(payload: unknown): CursorFields | 'leave' | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const { type, x, y, name } = payload as Record<string, unknown>;
  if (type === 'leave') return 'leave';
  if (type !== 'cursor') return null;
  if (!Number.isFinite(x) || !Number.isFinite(y) || typeof name !== 'string') return null;
  return { type, x: x as number, y: y as number, name: name.slice(0, MAX_NAME_LENGTH) };
}

export function applyCursorMessage(cursors: RemoteCursors, message: CursorMessage, now: number) {
  const fields = cursorFields(message.payload);
  if (fields === null) return cursors;
  const next = new Map(cursors);
  if (fields === 'leave') {
    if (!next.delete(message.userSeq)) return cursors;
    return next;
  }
  next.set(message.userSeq, {
    userSeq: message.userSeq,
    name: fields.name,
    x: fields.x,
    y: fields.y,
    seenAt: now,
  });
  return next;
}

export function pruneCursors(cursors: RemoteCursors, now: number) {
  const alive = [...cursors.values()].filter((cursor) => now - cursor.seenAt < CURSOR_STALE_MS);
  if (alive.length === cursors.size) return cursors;
  return new Map(alive.map((cursor) => [cursor.userSeq, cursor] as const));
}
