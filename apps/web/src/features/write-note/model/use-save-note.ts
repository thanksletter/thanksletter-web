'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { noteMutationKey, replaceNote, setPaperNotes } from '@/entities/rolling-paper';

import { saveNote } from './write-note';

export function useSaveNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: noteMutationKey,
    mutationFn: saveNote,
    onSuccess: ({ note }, { paper, editing }) => {
      setPaperNotes(queryClient, paper.key, (notes) =>
        editing ? replaceNote(note)(notes) : [...notes, note],
      );
    },
  });
}
