import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';

import { readFriends, saveFriends } from './demo-friends';

const readMemos = () => readMemberValue<Record<string, string>>('friend-memo', () => ({}));

export const readBrowserMemo = (id: string) => readMemos()[id] ?? '';

export function saveMemo(id: string, text: string) {
  const memos = readMemos();
  if (text) memos[id] = text;
  else delete memos[id];
  writeMemberValue('friend-memo', memos);
}

export function readMemo(id: string) {
  const friend = readFriends().friends.find((item) => item.id === id);
  return friend?.memo ?? readBrowserMemo(id);
}

export function saveServerMemo(id: string, text: string) {
  saveMemo(id, '');
  const state = readFriends();
  saveFriends({
    ...state,
    friends: state.friends.map((friend) =>
      friend.id === id ? { ...friend, memo: text || null } : friend,
    ),
  });
}
