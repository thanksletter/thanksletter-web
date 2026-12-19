import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Draft, type Letter, type LetterPerson } from '../model/letter';
import { OUTBOX } from './demo-outbox';

const DRAFT_KEY = 'thanksletter.demo.draft';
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

export function readLetter(code?: string | null): Letter | null {
  if (!code) return null;
  return OUTBOX.find((letter) => letter.code === code) ?? null;
}

export function isSentLetter(code: string) {
  return OUTBOX.some((letter) => letter.code === code);
}

const readReceived = () => readJSON<string[]>(RECEIVED_KEY, () => []);

export function keepReceived(code: string) {
  if (!readReceived().includes(code)) writeJSON(RECEIVED_KEY, [code, ...readReceived()]);
}

export const isMine = (person: LetterPerson | null | undefined, readMyId: () => string) =>
  Boolean(person?.self) || person?.uid === readMyId();

export function collectReceived(readMyId: () => string): Letter[] {
  const kept = readReceived()
    .map(readLetter)
    .filter((letter): letter is Letter => letter !== null)
    .map((letter) => ({ ...letter, short: '오늘' }));
  return kept.filter((letter) => isMine(letter.to, readMyId));
}

export function preview(body: string) {
  return body.split('\n').find((line) => line.trim()) ?? '';
}
