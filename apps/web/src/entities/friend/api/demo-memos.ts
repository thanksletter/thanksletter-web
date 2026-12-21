import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';
import { readUserSeq } from '@/shared/lib/session-user';

import type { Friend } from '../model/friend';
import { readFriends, saveFriends } from './demo-friends';

type SavedMemo = { text: string; at: number };

export type MemoSnapshot = {
  memo: string | null | undefined;
  saved: SavedMemo | undefined;
  showing: string | undefined;
};

const KEEP_SAVED = 60_000;

const showing = new Map<string, string>();
const arrived = new Map<string, string | null | undefined>();
const syncing: number[] = [];

const showingKey = (id: string) => `${readUserSeq()}:${id}`;

const readSaved = () => readMemberValue<Record<string, SavedMemo>>('saved-memo', () => ({}));

function writeSaved(id: string, saved: SavedMemo | undefined) {
  const all = { ...readSaved() };
  if (saved) all[id] = saved;
  else delete all[id];
  writeMemberValue('saved-memo', all);
}

function setShowing(id: string, text: string | undefined) {
  if (text === undefined) showing.delete(showingKey(id));
  else showing.set(showingKey(id), text);
}

function setListMemo(id: string, memo: string | null | undefined) {
  const state = readFriends();
  saveFriends({
    ...state,
    friends: state.friends.map((friend) => (friend.id === id ? { ...friend, memo } : friend)),
  });
}

const readMemos = () => readMemberValue<Record<string, string>>('friend-memo', () => ({}));

export const readBrowserMemo = (id: string) => readMemos()[id] ?? '';

const readUnsent = () => readMemberValue<string[]>('unsent-memo', () => []);

export const isMemoUnsent = (id: string) => readUnsent().includes(id);

export function dropBrowserMemo(id: string) {
  const memos = readMemos();
  if (id in memos) {
    delete memos[id];
    writeMemberValue('friend-memo', memos);
  }
  const unsent = readUnsent();
  if (unsent.includes(id)) {
    writeMemberValue(
      'unsent-memo',
      unsent.filter((item) => item !== id),
    );
  }
}

export function readMemo(id: string) {
  const text = showing.get(showingKey(id)) ?? readSaved()[id]?.text;
  if (text !== undefined) return text;
  return readFriends().friends.find((item) => item.id === id)?.memo ?? '';
}

export function snapshotMemo(id: string): MemoSnapshot {
  const friend = readFriends().friends.find((item) => item.id === id);
  return { memo: friend?.memo, saved: readSaved()[id], showing: showing.get(showingKey(id)) };
}

export function showMemo(id: string, text: string) {
  setShowing(id, text);
  setListMemo(id, text || null);
}

export function restoreMemo(id: string, snapshot: MemoSnapshot) {
  const key = showingKey(id);
  const current = readSaved()[id];
  const synced = arrived.has(key);
  const memo = synced ? arrived.get(key) : snapshot.memo;
  arrived.delete(key);
  if (current && current.at !== snapshot.saved?.at) {
    setShowing(id, undefined);
    setListMemo(id, current.text || null);
    return;
  }
  setShowing(id, snapshot.showing);
  if (!synced) writeSaved(id, snapshot.saved);
  setListMemo(id, snapshot.showing ?? memo);
}

export function saveServerMemo(id: string, text: string) {
  arrived.delete(showingKey(id));
  dropBrowserMemo(id);
  setShowing(id, undefined);
  writeSaved(id, { text, at: Date.now() });
  setListMemo(id, text || null);
}

export function startMemoSync() {
  const startedAt = Date.now();
  syncing.push(startedAt);
  return startedAt;
}

export function finishMemoSync(startedAt: number) {
  const index = syncing.indexOf(startedAt);
  if (index >= 0) syncing.splice(index, 1);
}

export function keepSavedMemos(friends: Friend[], startedAt: number) {
  const oldest = Math.min(startedAt, ...syncing, Date.now() - KEEP_SAVED);
  const saved = readSaved();
  writeMemberValue(
    'saved-memo',
    Object.fromEntries(Object.entries(saved).filter(([, item]) => item.at >= oldest)),
  );
  return friends.map((friend) => {
    const key = showingKey(friend.id);
    const item = saved[friend.id];
    const kept = item && item.at >= startedAt ? item.text || null : friend.memo;
    if (showing.has(key)) arrived.set(key, kept);
    const text = showing.get(key) ?? (item && item.at >= startedAt ? item.text : undefined);
    return text === undefined ? friend : { ...friend, memo: text || null };
  });
}
