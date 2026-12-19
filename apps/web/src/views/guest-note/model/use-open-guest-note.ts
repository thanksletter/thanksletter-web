import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { type OpenedGuestNote, openGuestNote } from '@/entities/letter';

import { type GuestNoteFailure, guestNoteFailureOf } from './guest-note-failure';

export function useOpenGuestNote(token: string) {
  const [note, setNote] = useState<OpenedGuestNote | null>(null);
  const [failure, setFailure] = useState<GuestNoteFailure | null>(null);
  const sending = useRef(false);
  const mutation = useMutation({
    gcTime: 0,
    mutationFn: (password: string) => openGuestNote(token, password),
  });

  const open = (password: string, onFailed: () => void) => {
    if (sending.current) return;
    sending.current = true;
    setFailure(null);
    mutation.mutate(password, {
      onSuccess: (opened) => {
        setNote(opened);
        mutation.reset();
      },
      onSettled: () => {
        sending.current = false;
      },
      onError: (error) => {
        setFailure(guestNoteFailureOf(error));
        onFailed();
      },
    });
  };

  return { note, failure, opening: mutation.isPending, open };
}
