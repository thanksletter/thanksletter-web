'use client';

import { claimLegacyValues, clearMemberValues, isWaitingForOwner } from '@/shared/lib/member-store';
import { readUserSeq } from '@/shared/lib/session-user';

import { clearReturnTo } from './demo-return-to';
import { CHANGE_EVENT, DEMO_PREFIX } from './session-storage';

export function clearAll(userSeq = readUserSeq()) {
  clearReturnTo();
  claimLegacyValues();
  clearMemberValues(userSeq);
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(DEMO_PREFIX) && !isWaitingForOwner(key))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
