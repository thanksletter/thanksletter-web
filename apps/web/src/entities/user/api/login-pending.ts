'use client';

import { DEMO_PREFIX } from './session-storage';

const PENDING_KEY = `${DEMO_PREFIX}login-pending`;

export function markLoginPending() {
  try {
    sessionStorage.setItem(PENDING_KEY, '1');
  } catch {
    return;
  }
}

export function hasLoginPending() {
  try {
    return sessionStorage.getItem(PENDING_KEY) !== null;
  } catch {
    return false;
  }
}

export function takeLoginPending() {
  try {
    const pending = sessionStorage.getItem(PENDING_KEY) !== null;
    sessionStorage.removeItem(PENDING_KEY);
    return pending;
  } catch {
    return false;
  }
}
