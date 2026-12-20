import { writeJSON } from '@/shared/lib/store';

import { type Friend, type FriendRequest, type FriendsState } from '../model/friend';
import { DEFAULT_STATE } from './default-friends';

const FRIENDS_KEY = 'thanksletter.demo.friends.v5';
const CHANGE = 'friends:change';

export function readFriends(): FriendsState {
  try {
    const saved = JSON.parse(localStorage.getItem(FRIENDS_KEY) ?? 'null') as FriendsState | null;
    if (!saved) return structuredClone(DEFAULT_STATE);
    return saved;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function hasSavedFriends() {
  try {
    return localStorage.getItem(FRIENDS_KEY) !== null;
  } catch {
    return false;
  }
}

export function findPerson(id: string): Friend | FriendRequest | null {
  const state = readFriends();
  const pools: (Friend | FriendRequest)[][] = [
    state.friends,
    state.requests,
    DEFAULT_STATE.friends,
    DEFAULT_STATE.requests,
  ];
  return pools.flat().find((person) => person.id === id) ?? null;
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
