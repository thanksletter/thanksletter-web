'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { replaceNote, setPaperNotes } from '@/entities/rolling-paper';

import { saveNote } from './write-note';

export function useSaveNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveNote,
    onSuccess: ({ note }, { paper, editing }) => {
      setPaperNotes(queryClient, paper.key, (notes) =>
        editing ? replaceNote(note)(notes) : [...notes, note],
      );
    },
  });
}
