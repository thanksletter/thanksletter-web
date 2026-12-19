'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import {
  cachedPaper,
  deletePostIt,
  noteMutationKey,
  restorePostIt,
  type RollingNote,
  setPaperNotes,
} from '@/entities/rolling-paper';

type RemovedNote = { paperKey: string; note: RollingNote; index: number };

type DeleteInput = {
  paperKey: string;
  note: RollingNote;
  onDelete: () => void;
  onRestore: () => void;
};

export function useDeleteNote() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationKey: noteMutationKey,
    mutationFn: ({ note }: RemovedNote) => deletePostIt(note.id),
    onSuccess: (_data, { paperKey, note }) =>
      setPaperNotes(queryClient, paperKey, (notes) => notes.filter((item) => item.id !== note.id)),
  });

  const restore = useMutation({
    mutationKey: noteMutationKey,
    mutationFn: ({ note }: RemovedNote) => restorePostIt(note.id),
    onSuccess: (_data, { paperKey, note, index }) =>
      setPaperNotes(queryClient, paperKey, (notes) => [
        ...notes.slice(0, index),
        note,
        ...notes.slice(index).filter((item) => item.id !== note.id),
      ]),
  });

  return async ({ paperKey, note, onDelete, onRestore }: DeleteInput) => {
    const notes = cachedPaper(queryClient, paperKey)?.notes ?? [];
    const removed = { paperKey, note, index: notes.findIndex((item) => item.id === note.id) };
    try {
      await remove.mutateAsync(removed);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    onDelete();
    toast.show('포스트잇을 삭제했어요.', '되돌리기', () =>
      restore.mutate(removed, {
        onSuccess: () => {
          onRestore();
          toast.show('포스트잇을 되돌렸어요.');
        },
        onError: (error) => toast.show(readErrorMessage(error)),
      }),
    );
  };
}
