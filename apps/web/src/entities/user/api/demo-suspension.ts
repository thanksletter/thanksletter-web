'use client';

import { demoSuspension, type Suspension } from '../model/suspension';
import { isSignedIn } from './demo-user';
import { readJson, SUSPENSION_KEY, write } from './session-storage';

export const clearSuspension = () => write(localStorage, SUSPENSION_KEY, null);

export function readSuspension(): Suspension | null {
  const saved = readJson<Suspension>(localStorage, SUSPENSION_KEY);
  if (!saved?.reason) return null;
  if (saved.endsAt !== null && saved.endsAt <= Date.now()) return null;
  return saved;
}

export const isSuspended = () => isSignedIn() && readSuspension() !== null;

export const suspend = (suspension: Suspension = demoSuspension()) =>
  write(localStorage, SUSPENSION_KEY, JSON.stringify(suspension));

export function saveAppeal(text: string) {
  const suspension = readSuspension();
  if (!suspension || suspension.appeal) return suspension;
  const next = { ...suspension, appeal: { text, submittedAt: Date.now() } };
  suspend(next);
  return next;
}
