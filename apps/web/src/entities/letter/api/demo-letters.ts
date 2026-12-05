import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Draft, type Letter, type LetterPerson } from '../model/letter';
import { INBOX } from './demo-inbox';
import { OUTBOX } from './demo-outbox';
import { removedCodes } from './demo-trash';

const DRAFT_KEY = 'thanksletter.demo.draft';
const SENT_KEY = 'thanksletter.demo.sent';
const RECEIVED_KEY = 'thanksletter.demo.received';

export const readDraft = () => readJSON<Draft | null>(DRAFT_KEY, () => null);

export const saveDraft = (draft: Draft) => writeJSON(DRAFT_KEY, draft);

export const handOffDraft = (draft: Draft) => saveDraft({ ...draft, handoff: true });

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    return;
  }
}

export const readSent = () => readJSON<Letter[]>(SENT_KEY, () => []);

export const addSent = (letter: Letter) => writeJSON(SENT_KEY, [letter, ...readSent()]);

export function readLetter(code?: string | null): Letter | null {
  if (!code) return INBOX[0] ?? null;
  const all = [...readSent(), ...INBOX, ...OUTBOX];
  return all.find((letter) => letter.code === code) ?? null;
}

export function isSentLetter(code: string) {
  return [...readSent(), ...OUTBOX].some((letter) => letter.code === code);
}

export function createCode() {
  return Math.random().toString(36).slice(2, 6);
}

const readReceived = () => readJSON<string[]>(RECEIVED_KEY, () => []);

export function keepReceived(code: string) {
  if (!readReceived().includes(code)) writeJSON(RECEIVED_KEY, [code, ...readReceived()]);
}

export const isMine = (person: LetterPerson | null | undefined, readMyId: () => string) =>
  Boolean(person?.self) || person?.uid === readMyId();

export function collectReceived(readMyId: () => string): Letter[] {
  const codes = new Set(INBOX.map((letter) => letter.code));
  const kept = readReceived()
    .filter((code) => !codes.has(code))
    .map(readLetter)
    .filter((letter): letter is Letter => letter !== null)
    .map((letter) => ({ ...letter, short: '오늘' }));
  const removed = removedCodes();
  return [...kept, ...INBOX].filter(
    (letter) => isMine(letter.to, readMyId) && !removed.has(letter.code),
  );
}

export function preview(body: string) {
  return body.split('\n').find((line) => line.trim()) ?? '';
}
