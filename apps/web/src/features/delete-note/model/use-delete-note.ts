'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import { deletePostIt, restorePostIt, type RollingNote } from '@/entities/rolling-paper';

type DeleteInput = {
  note: RollingNote;
  onDelete: () => void;
  onRestore: () => void;
};

export function useDeleteNote() {
  const toast = useToast();

  async function restore(note: RollingNote, onRestore: () => void) {
    try {
      await restorePostIt(note.id);
      onRestore();
      toast.show('포스트잇을 되돌렸어요.');
    } catch (error) {
      toast.show(readErrorMessage(error));
    }
  }

  return async ({ note, onDelete, onRestore }: DeleteInput) => {
    try {
      await deletePostIt(note.id);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    onDelete();
    toast.show('포스트잇을 삭제했어요.', '되돌리기', () => void restore(note, onRestore));
  };
}
