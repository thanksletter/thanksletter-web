import { readJSON, writeJSON } from '@/shared/lib/store';

import type { Friend } from '../model/friend';

const KNOWN_KEY = 'thanksletter.friends.known';

const isIdList = (value: unknown) =>
  Array.isArray(value) && value.every((id) => typeof id === 'string');

const knownKey = (userSeq: number) => `${KNOWN_KEY}.${userSeq}`;

const readKnown = (userSeq: number) =>
  readJSON<string[] | null>(knownKey(userSeq), () => null, isIdList);

export function rememberFriend(userSeq: number, friendId: string) {
  const known = readKnown(userSeq);
  if (known && !known.includes(friendId)) writeJSON(knownKey(userSeq), [...known, friendId]);
}

export function takeNewFriends(userSeq: number, friends: Friend[], local: Friend[]): Friend[] {
  const known = readKnown(userSeq);
  writeJSON(
    knownKey(userSeq),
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
