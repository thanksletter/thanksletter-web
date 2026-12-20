import { readJSON, writeJSON } from '@/shared/lib/store';

import type { Friend } from '../model/friend';

const KNOWN_KEY = 'thanksletter.friends.known';

const isIdList = (value: unknown) =>
  Array.isArray(value) && value.every((id) => typeof id === 'string');

const knownKey = (userSeq: number) => `${KNOWN_KEY}.${userSeq}`;

const readKnown = (userSeq: number) =>
  readJSON<string[] | null>(knownKey(userSeq), () => null, isIdList);

const rememberedKey = (userSeq: number) => `${KNOWN_KEY}.remembered.${userSeq}`;

const isTimes = (value: unknown) => typeof value === 'object' && value !== null;

const readRemembered = (userSeq: number) =>
  readJSON<Record<string, number>>(rememberedKey(userSeq), () => ({}), isTimes);

export function rememberFriend(userSeq: number, friendId: string) {
  writeJSON(rememberedKey(userSeq), { ...readRemembered(userSeq), [friendId]: Date.now() });
}

export function takeNewFriends(
  userSeq: number,
  friends: Friend[],
  local: Friend[],
  startedAt = Date.now(),
): Friend[] {
  const known = readKnown(userSeq);
  const remembered = readRemembered(userSeq);
  const ids = new Set(friends.map((friend) => friend.id));
  writeJSON(knownKey(userSeq), [...ids]);
  writeJSON(
    rememberedKey(userSeq),
    Object.fromEntries(
      Object.entries(readRemembered(userSeq)).filter(([id, at]) => !ids.has(id) && at >= startedAt),
    ),
  );
  if (known === null) return [];
  const seen = new Set([...known, ...Object.keys(remembered), ...local.map((friend) => friend.id)]);
  return friends.filter((friend) => !seen.has(friend.id));
}

export function newFriendsMessage(friends: Friend[]) {
  const [first] = friends;
  if (!first) return null;
  return friends.length === 1
    ? `${first.name} 님과 친구가 됐어요.`
    : `${first.name} 님 외 ${friends.length - 1}명과 친구가 됐어요.`;
}
