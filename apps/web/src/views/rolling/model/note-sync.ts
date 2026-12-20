import type { Mutation } from '@tanstack/react-query';

import { noteMutationKey } from '@/entities/rolling-paper';

export const NOTES_CHANGED = { type: 'notes' } as const;

export const NOTE_RELOAD_DELAY = 300;
export const RELOAD_RETRIES = 2;
export const RELOAD_RETRY_DELAY = 1_000;

export function isNotesChanged(payload: unknown) {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    (payload as { type?: unknown }).type === NOTES_CHANGED.type
  );
}

export function isNoteMutation(mutation: Pick<Mutation, 'options'>) {
  const key = mutation.options.mutationKey;
  return key?.length === noteMutationKey.length && key[0] === noteMutationKey[0];
}
