import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';
import { hasServerFields } from '@/shared/lib/server-fields';

import { readFriends, saveFriends } from './demo-friends';

type SavedMemo = { text: string; at: number };

const KEEP_SAVED = 60_000;

const readSaved = () => readMemberValue<Record<string, SavedMemo>>('saved-memo', () => ({}));

function savedMemo(id: string) {
  const saved = readSaved()[id];
  return saved && Date.now() - saved.at < KEEP_SAVED ? saved.text : undefined;
}

function keepSaved(id: string, text: string) {
  const now = Date.now();
  const kept = Object.entries(readSaved()).filter(([, saved]) => now - saved.at < KEEP_SAVED);
  writeMemberValue('saved-memo', { ...Object.fromEntries(kept), [id]: { text, at: now } });
}

const readMemos = () => readMemberValue<Record<string, string>>('friend-memo', () => ({}));

export const readBrowserMemo = (id: string) => readMemos()[id] ?? '';

export function saveMemo(id: string, text: string) {
  const memos = readMemos();
  if (text) memos[id] = text;
  else delete memos[id];
  writeMemberValue('friend-memo', memos);
}

export function readMemo(id: string) {
  if (!hasServerFields()) return readBrowserMemo(id);
  const saved = savedMemo(id);
  if (saved !== undefined) return saved;
  const friend = readFriends().friends.find((item) => item.id === id);
  return friend?.memo ?? readBrowserMemo(id);
}

export const isMemoSavedHere = (id: string) => savedMemo(id) !== undefined;

export function saveServerMemo(id: string, text: string) {
  saveMemo(id, '');
  keepSaved(id, text);
  const state = readFriends();
  saveFriends({
    ...state,
    friends: state.friends.map((friend) =>
      friend.id === id ? { ...friend, memo: text || null } : friend,
    ),
  });
}
