'use client';

import { DEMO_PREFIX } from './session-storage';

const WELCOME_KEY = `${DEMO_PREFIX}welcome-pending`;

export function markWelcomePending() {
  try {
    sessionStorage.setItem(WELCOME_KEY, '1');
  } catch {
    return;
  }
}

export function takeWelcomePending() {
  try {
    const pending = sessionStorage.getItem(WELCOME_KEY) !== null;
    sessionStorage.removeItem(WELCOME_KEY);
    return pending;
  } catch {
    return false;
  }
}
