import { readJSON, writeJSON } from '@/shared/lib/store';

import type { Friend } from '../model/friend';

const KNOWN_KEY = 'thanksletter.friends.known';

const isIdList = (value: unknown) =>
  Array.isArray(value) && value.every((id) => typeof id === 'string');

export function takeNewFriends(userSeq: number, friends: Friend[], local: Friend[]): Friend[] {
  const key = `${KNOWN_KEY}.${userSeq}`;
  const known = readJSON<string[] | null>(key, () => null, isIdList);
  writeJSON(
    key,
    friends.map((friend) => friend.id),
  );
  if (known === null) return [];
  const seen = new Set([...known, ...local.map((friend) => friend.id)]);
  return friends.filter((friend) => !seen.has(friend.id));
}

export function newFriendsMessage(friends: Friend[]) {
  const [first] = friends;
  if (!first) return null;
  return friends.length === 1
    ? `${first.name} 님과 친구가 됐어요.`
    : `${first.name} 님 외 ${friends.length - 1}명과 친구가 됐어요.`;
}
