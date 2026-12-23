import { queryOptions } from '@tanstack/react-query';

import { type OpenedGuestNote, openGuestNote } from '@/entities/letter';

import { type GuestNoteFailure, guestNoteFailureOf } from './guest-note-failure';

export type GuestNoteEntry = {
  note: OpenedGuestNote | null;
  failure: GuestNoteFailure | null;
};

const PASSWORD_REQUIRED: GuestNoteEntry = { note: null, failure: null };

async function enterGuestNote(token: string): Promise<GuestNoteEntry> {
  try {
    return { note: await openGuestNote(token, null), failure: null };
  } catch (error) {
    const failure = guestNoteFailureOf(error);
    if (failure === 'unknown') throw error;
    return failure === 'wrongPassword' ? PASSWORD_REQUIRED : { note: null, failure };
  }
}

export const guestNoteEntryQuery = (token: string) =>
  queryOptions({
    queryKey: ['guest-note-entry', token],
    queryFn: () => enterGuestNote(token),
    staleTime: Infinity,
    gcTime: 0,
  });
