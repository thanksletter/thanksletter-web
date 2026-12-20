import { toneOf } from '@/entities/friend';

import type { CursorMessage } from './cursor-channel';
import { type CursorShape, isCursorShape, isCursorTone } from './cursor-style';

export type RemoteCursor = {
  userSeq: number;
  name: string;
  shape: CursorShape;
  tone: number;
  x: number | null;
  y: number | null;
  seenAt: number;
};

export type RemoteCursors = ReadonlyMap<number, RemoteCursor>;

export const NO_CURSORS: RemoteCursors = new Map();

export const CURSOR_STALE_MS = 30_000;

const MAX_NAME_LENGTH = 20;

type Identity = { name: string; shape: CursorShape; tone: number };

type CursorFields =
  | (Identity & { type: 'hello'; ask: boolean; x?: number | null; y?: number | null })
  | (Identity & { type: 'cursor'; x: number; y: number })
  | { type: 'leave' }
  | { type: 'bye' };

function identityOf(fields: Record<string, unknown>, userSeq: number): Identity | null {
  const { name, shape, tone } = fields;
  if (typeof name !== 'string') return null;
  return {
    name: name.slice(0, MAX_NAME_LENGTH),
    shape: isCursorShape(shape) ? shape : 'arrow',
    tone: isCursorTone(tone) ? tone : toneOf(userSeq),
  };
}

function spotOf(fields: Record<string, unknown>) {
  const { x, y } = fields;
  if (x === undefined && y === undefined) return {};
  if (Number.isFinite(x) && Number.isFinite(y)) return { x: x as number, y: y as number };
  return { x: null, y: null };
}

export function asksHello(message: CursorMessage) {
  const fields = cursorFields(message.payload, message.userSeq);
  return fields?.type === 'hello' && fields.ask;
}

function cursorFields(payload: unknown, userSeq: number): CursorFields | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const fields = payload as Record<string, unknown>;
  const { type, x, y } = fields;
  if (type === 'leave') return { type };
  if (type === 'bye') return { type };
  if (type !== 'hello' && type !== 'cursor') return null;
  const identity = identityOf(fields, userSeq);
  if (identity === null) return null;
  if (type === 'hello') return { type, ...identity, ask: fields.ask === true, ...spotOf(fields) };
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { type, ...identity, x: x as number, y: y as number };
}

export function applyCursorMessage(cursors: RemoteCursors, message: CursorMessage, now: number) {
  const fields = cursorFields(message.payload, message.userSeq);
  if (fields === null) return cursors;
  const { userSeq } = message;
  const current = cursors.get(userSeq);
  const next = new Map(cursors);
  if (fields.type === 'bye') {
    if (!next.delete(userSeq)) return cursors;
    return next;
  }
  if (fields.type === 'leave') {
    if (!current) return cursors;
    next.set(userSeq, { ...current, x: null, y: null, seenAt: now });
    return next;
  }
  const identity = { name: fields.name, shape: fields.shape, tone: fields.tone };
  const point =
    fields.x === undefined || fields.y === undefined
      ? { x: current?.x ?? null, y: current?.y ?? null }
      : { x: fields.x, y: fields.y };
  next.set(userSeq, { userSeq, ...identity, ...point, seenAt: now });
  return next;
}

export const visibleCursors = (cursors: RemoteCursors) =>
  [...cursors.values()].filter((cursor) => cursor.x !== null && cursor.y !== null);

export function pruneCursors(cursors: RemoteCursors, now: number) {
  const alive = [...cursors.values()].filter((cursor) => now - cursor.seenAt < CURSOR_STALE_MS);
  if (alive.length === cursors.size) return cursors;
  return new Map(alive.map((cursor) => [cursor.userSeq, cursor] as const));
}
