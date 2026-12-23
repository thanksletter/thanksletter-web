'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { deleteSentGuestNote, noteKeys, removeCachedGuestNote } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';

import { DELETE_GUEST_NOTE_TEXT } from './delete-guest-note-text';

export function useDeleteGuestNote() {
  const toast = useToast();
  const client = useQueryClient();
  const [guestNoteSeq, setGuestNoteSeq] = useState<number | null>(null);

  const remove = useMutation({
    mutationFn: deleteSentGuestNote,
    onSuccess: (_data, deletedSeq) => {
      removeCachedGuestNote(client, String(readUserSeq()), deletedSeq);
      toast.show(DELETE_GUEST_NOTE_TEXT.done);
    },
    onError: (error) => toast.show(readErrorMessage(error)),
    onSettled: () => {
      setGuestNoteSeq(null);
      return client.invalidateQueries({ queryKey: noteKeys.sentGuestNotes(String(readUserSeq())) });
    },
  });

  return {
    openDelete: setGuestNoteSeq,
    dialog: {
      open: guestNoteSeq !== null,
      busy: remove.isPending,
      onClose: () => {
        if (!remove.isPending) setGuestNoteSeq(null);
      },
      onConfirm: () => {
        if (guestNoteSeq !== null && !remove.isPending) remove.mutate(guestNoteSeq);
      },
    },
  };
}
