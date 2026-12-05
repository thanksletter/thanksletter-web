'use client';

import { VERIFIED_KEY, write } from './session-storage';

export const markVerified = (phone: string) => write(localStorage, VERIFIED_KEY, phone);

export const clearVerified = () => write(localStorage, VERIFIED_KEY, null);

export function readVerifiedPhone() {
  try {
    return localStorage.getItem(VERIFIED_KEY);
  } catch {
    return null;
  }
}

export const isVerified = () => Boolean(readVerifiedPhone());
