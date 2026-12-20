'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  noteMutationKey,
  replaceNote,
  type RollingNote,
  setPaperNotes,
} from '@/entities/rolling-paper';

import { recolorNote } from './edit-note';

type RecolorInput = { paperKey: string; note: RollingNote; color: string };

export function useRecolorNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: noteMutationKey,
    mutationFn: ({ note, color }: RecolorInput) => recolorNote(note, color),
    onSuccess: (next, { paperKey }) => setPaperNotes(queryClient, paperKey, replaceNote(next)),
  });
}
