import { readUserSeq } from '@/shared/lib/session-user';
import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Draft, type Letter, type LetterPerson } from '../model/letter';
import { OUTBOX } from './demo-outbox';

const DRAFT_KEY = 'thanksletter.demo.draft';
const RECEIVED_KEY = 'thanksletter.demo.received';
const DRAFT_KEEP_MS = 90 * 24 * 60 * 60 * 1000;

function draftKey() {
  const userSeq = readUserSeq();
  return userSeq === undefined ? null : `${DRAFT_KEY}.${userSeq}`;
}

const isExpired = (draft: Draft) => Date.now() - (draft.savedAt ?? 0) > DRAFT_KEEP_MS;

export function readDraft() {
  const key = draftKey();
  const draft = key ? readJSON<Draft | null>(key, () => null) : null;
  if (!draft || !isExpired(draft)) return draft;
  clearDraft();
  return null;
}

export function saveDraft(draft: Draft) {
  const key = draftKey();
  const revision = (readDraft()?.revision ?? 0) + 1;
  if (key) writeJSON(key, { ...draft, revision, synced: false, savedAt: Date.now() });
  return revision;
}

export function markDraftSynced(draftId: string, revision: number) {
  const key = draftKey();
  const saved = readDraft();
  if (key && saved?.draftId === draftId && saved.revision === revision) {
    writeJSON(key, { ...saved, synced: true });
  }
}

export const handOffDraft = (draft: Draft) => saveDraft({ ...draft, handoff: true });

export function clearDraft() {
  try {
    const key = draftKey();
    if (key) localStorage.removeItem(key);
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
