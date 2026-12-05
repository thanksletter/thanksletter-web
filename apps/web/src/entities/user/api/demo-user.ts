'use client';

import { type DemoUser } from '../model/demo-user';
import { readJson, SUSPENSION_KEY, USER_KEY, write } from './session-storage';

const DEFAULT_NAME = '채원';

function readSaved(): DemoUser | null {
  const saved = readJson<DemoUser>(localStorage, USER_KEY);
  return saved?.name ? saved : null;
}

export const isSignedIn = () => readSaved() !== null;

export const readUser = (): DemoUser => readSaved() ?? { name: DEFAULT_NAME };

export const saveUser = (name: string) => write(localStorage, USER_KEY, JSON.stringify({ name }));

export function clearUser() {
  write(localStorage, USER_KEY, null);
  write(localStorage, SUSPENSION_KEY, null);
}
