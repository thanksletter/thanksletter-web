'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  noteMutationKey,
  replaceNote,
  type RollingNote,
  setPaperNotes,
} from '@/entities/rolling-paper';

import { placeNote } from './edit-note';

type PlaceInput = { paperKey: string; before: RollingNote; note: RollingNote };

export function usePlaceNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: noteMutationKey,
    mutationFn: ({ before, note }: PlaceInput) => placeNote(before, note),
    onMutate: ({ paperKey, note }) => setPaperNotes(queryClient, paperKey, replaceNote(note)),
    onError: (_error, { paperKey, before }) =>
      setPaperNotes(queryClient, paperKey, replaceNote(before)),
  });
}
