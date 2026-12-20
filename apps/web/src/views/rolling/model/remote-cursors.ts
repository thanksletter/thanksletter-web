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
  movedAt: number;
};

export type RemoteCursors = ReadonlyMap<number, RemoteCursor>;

export type TabCursors = ReadonlyMap<string, RemoteCursor>;

export const NO_CURSORS: RemoteCursors = new Map();

export const NO_TAB_CURSORS: TabCursors = new Map();

export const CURSOR_STALE_MS = 30_000;

const MAX_NAME_LENGTH = 20;
const MAX_TAB_LENGTH = 16;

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

function tabKeyOf({ userSeq, payload }: CursorMessage) {
  const { tab } = payload as Record<string, unknown>;
  return typeof tab === 'string' ? `${userSeq}:${tab.slice(0, MAX_TAB_LENGTH)}` : String(userSeq);
}

export function applyCursorMessage(cursors: TabCursors, message: CursorMessage, now: number) {
  const fields = cursorFields(message.payload, message.userSeq);
  if (fields === null) return cursors;
  const { userSeq } = message;
  const key = tabKeyOf(message);
  const current = cursors.get(key);
  const next = new Map(cursors);
  if (fields.type === 'bye') {
    if (!next.delete(key)) return cursors;
    return next;
  }
  if (fields.type === 'leave') {
    if (!current) return cursors;
    next.set(key, { ...current, x: null, y: null, seenAt: now });
    return next;
  }
  const identity = { name: fields.name, shape: fields.shape, tone: fields.tone };
  const point =
    fields.x === undefined || fields.y === undefined
      ? { x: current?.x ?? null, y: current?.y ?? null }
      : { x: fields.x, y: fields.y };
  const moved = point.x !== current?.x || point.y !== current.y;
  const movedAt = moved ? now : current.movedAt;
  next.set(key, { userSeq, ...identity, ...point, seenAt: now, movedAt });
  return next;
}

const isVisible = (cursor: RemoteCursor) => cursor.x !== null && cursor.y !== null;

function isPreferred(cursor: RemoteCursor, other: RemoteCursor) {
  if (isVisible(cursor) !== isVisible(other)) return isVisible(cursor);
  return cursor.movedAt > other.movedAt;
}

export function cursorsByMember(cursors: TabCursors): RemoteCursors {
  const members = new Map<number, RemoteCursor>();
  for (const cursor of cursors.values()) {
    const other = members.get(cursor.userSeq);
    if (!other || isPreferred(cursor, other)) members.set(cursor.userSeq, cursor);
  }
  return members;
}

export const visibleCursors = (cursors: RemoteCursors) => [...cursors.values()].filter(isVisible);

export function pruneCursors(cursors: TabCursors, now: number): TabCursors {
  const alive = [...cursors].filter(([, cursor]) => now - cursor.seenAt < CURSOR_STALE_MS);
  if (alive.length === cursors.size) return cursors;
  return new Map(alive);
}
