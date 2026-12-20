import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';
import { hasServerFields, isServerFieldsChecked } from '@/shared/lib/server-fields';

import { readFriends, saveFriends } from './demo-friends';

type SavedMemo = { text: string; at: number };

export type MemoSnapshot = { memo: string | null | undefined; saved: SavedMemo | undefined };

const KEEP_SAVED = 60_000;

const readSaved = () => readMemberValue<Record<string, SavedMemo>>('saved-memo', () => ({}));

function writeSaved(id: string, saved: SavedMemo | undefined) {
  const now = Date.now();
  const kept = Object.entries(readSaved()).filter(
    ([key, item]) => key !== id && now - item.at < KEEP_SAVED,
  );
  writeMemberValue('saved-memo', {
    ...Object.fromEntries(kept),
    ...(saved ? { [id]: saved } : {}),
  });
}

function savedMemo(id: string) {
  const saved = readSaved()[id];
  return saved && Date.now() - saved.at < KEEP_SAVED ? saved : undefined;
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

function markUnsent(id: string, unsent: boolean) {
  const others = readUnsent().filter((item) => item !== id);
  writeMemberValue('unsent-memo', unsent ? [...others, id] : others);
}

function writeBrowserMemo(id: string, text: string) {
  const memos = readMemos();
  const before = memos[id] ?? '';
  if (text) memos[id] = text;
  else delete memos[id];
  writeMemberValue('friend-memo', memos);
  return before;
}

export function saveMemo(id: string, text: string) {
  const before = writeBrowserMemo(id, text);
  if (!isServerFieldsChecked()) {
    if (text || before) markUnsent(id, true);
  } else if (!text) markUnsent(id, false);
}

export function dropBrowserMemo(id: string) {
  writeBrowserMemo(id, '');
  markUnsent(id, false);
}

export function readMemo(id: string) {
  if (!hasServerFields()) return readBrowserMemo(id);
  const saved = savedMemo(id);
  if (saved) return saved.text;
  const friend = readFriends().friends.find((item) => item.id === id);
  return friend?.memo ?? readBrowserMemo(id);
}

export const isMemoSavedHere = (id: string) => savedMemo(id) !== undefined;

export function snapshotMemo(id: string): MemoSnapshot {
  const friend = readFriends().friends.find((item) => item.id === id);
  return { memo: friend?.memo, saved: savedMemo(id) };
}

export function showMemo(id: string, text: string) {
  writeSaved(id, { text, at: Date.now() });
  setListMemo(id, text || null);
}

export function restoreMemo(id: string, { memo, saved }: MemoSnapshot) {
  writeSaved(id, saved);
  setListMemo(id, memo);
}

export function saveServerMemo(id: string, text: string) {
  dropBrowserMemo(id);
  showMemo(id, text);
}
