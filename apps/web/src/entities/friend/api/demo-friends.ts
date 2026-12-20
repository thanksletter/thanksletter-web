import { FRIENDS_KEY } from '@/shared/lib/member-store';
import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Friend, type FriendRequest, type FriendsState } from '../model/friend';

const CHANGE = 'friends:change';

const emptyState = (): FriendsState => ({ friends: [], requests: [], sent: [], invite: '' });

export const readFriends = () => readJSON<FriendsState>(FRIENDS_KEY, emptyState);

export const hasSavedFriends = () =>
  readJSON<FriendsState | null>(FRIENDS_KEY, () => null) !== null;

export function findPerson(id: string): Friend | FriendRequest | null {
  const { friends, requests } = readFriends();
  return [...friends, ...requests].find((person) => person.id === id) ?? null;
}

export function saveFriends(state: FriendsState) {
  writeJSON(FRIENDS_KEY, state);
  document.dispatchEvent(new CustomEvent(CHANGE));
}

export function clearFriends() {
  try {
    localStorage.removeItem(FRIENDS_KEY);
  } catch {
    return;
  }
  document.dispatchEvent(new CustomEvent(CHANGE));
}

export const onFriendsChange = (handler: () => void) => {
  document.addEventListener(CHANGE, handler);
  return () => document.removeEventListener(CHANGE, handler);
};
