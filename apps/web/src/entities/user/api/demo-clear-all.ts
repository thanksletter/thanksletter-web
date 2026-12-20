'use client';

import { claimLegacyValues, clearMemberValues } from '@/shared/lib/member-store';

import { clearReturnTo } from './demo-return-to';
import { CHANGE_EVENT, DEMO_PREFIX } from './session-storage';

export function clearAll() {
  clearReturnTo();
  claimLegacyValues();
  clearMemberValues();
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(DEMO_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
