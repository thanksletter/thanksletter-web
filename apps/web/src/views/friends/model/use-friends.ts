'use client';

import { useSyncExternalStore } from 'react';

import {
  type FriendsState,
  hasSavedFriends,
  onFriendsChange,
  readFriends,
} from '@/entities/friend';

let cachedKey = '';
let cachedState: FriendsState | null = null;

function subscribe(onChange: () => void) {
  const stop = onFriendsChange(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    stop();
    window.removeEventListener('storage', onChange);
  };
}

function snapshot() {
  if (!hasSavedFriends()) return null;
  const next = readFriends();
  const key = JSON.stringify(next);
  if (key !== cachedKey) {
    cachedKey = key;
    cachedState = next;
  }
  return cachedState;
}

export function useFriends() {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

const noop = () => () => undefined;

export function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
