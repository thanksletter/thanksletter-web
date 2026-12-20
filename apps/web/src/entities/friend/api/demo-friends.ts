import { readCachedValue, writeCachedValue } from '@/shared/lib/member-store';

import { type Friend, type FriendRequest, type FriendsState } from '../model/friend';

const CHANGE = 'friends:change';

const emptyState = (): FriendsState => ({ friends: [], requests: [], sent: [], invite: '' });

export const readFriends = () => readCachedValue<FriendsState>('friends', emptyState);

export const hasSavedFriends = () =>
  readCachedValue<FriendsState | null>('friends', () => null) !== null;

export function findPerson(id: string): Friend | FriendRequest | null {
  const { friends, requests } = readFriends();
  return [...friends, ...requests].find((person) => person.id === id) ?? null;
}

export function saveFriends(state: FriendsState) {
  writeCachedValue('friends', state);
  document.dispatchEvent(new CustomEvent(CHANGE));
}

export const onFriendsChange = (handler: () => void) => {
  document.addEventListener(CHANGE, handler);
  return () => document.removeEventListener(CHANGE, handler);
};
