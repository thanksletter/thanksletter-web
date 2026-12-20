'use client';

import { useSyncExternalStore } from 'react';

import { isSuspended } from '../api/demo-suspension';
import { isSignedIn, readUser } from '../api/demo-user';
import { CHANGE_EVENT } from '../api/session-storage';

export type DemoSession = {
  signedIn: boolean;
  name: string;
  suspended: boolean;
  userSeq?: number;
} | null;

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  window.addEventListener('pageshow', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

let cachedKey = '';
let cachedSession: DemoSession = null;

function snapshot(): DemoSession {
  const signedIn = isSignedIn();
  const user = signedIn ? readUser() : null;
  const next = {
    signedIn,
    name: user?.name ?? '',
    userSeq: user?.userSeq,
    suspended: isSuspended(),
  };
  const key = JSON.stringify(next);
  if (key !== cachedKey) {
    cachedKey = key;
    cachedSession = next;
  }
  return cachedSession;
}

export function useDemoSession(): DemoSession {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
