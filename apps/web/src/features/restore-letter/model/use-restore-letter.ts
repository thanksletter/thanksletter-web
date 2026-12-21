'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import { noteSeqOf, refreshNoteBoxes, restoreTrashNotes } from '@/entities/letter';
import { readUserId } from '@/entities/user';

export function useRestoreLetter() {
  const toast = useToast();
  const client = useQueryClient();
  return async (code: string) => {
    try {
      await restoreTrashNotes([noteSeqOf(code)]);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    await refreshNoteBoxes(client, readUserId(), ['trash', 'received', 'sent']);
    toast.show('편지를 편지함으로 되돌렸어요.');
  };
}
