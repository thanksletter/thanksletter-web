import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { guestPasswordError, type OpenedGuestNote, openGuestNote } from '@/entities/letter';

import type { GuestNoteEntry } from './guest-note-entry';
import { type GuestNoteFailure, guestNoteFailureOf } from './guest-note-failure';

export function useOpenGuestNote(token: string, entry: GuestNoteEntry) {
  const [note, setNote] = useState<OpenedGuestNote | null>(entry.note);
  const [password, setPassword] = useState<string | null>(null);
  const [failure, setFailure] = useState<GuestNoteFailure | null>(entry.failure);
  const [replied, setReplied] = useState(false);
  const sending = useRef(false);
  const mutation = useMutation({
    gcTime: 0,
    mutationFn: (typed: string) => openGuestNote(token, typed),
  });

  const open = (typed: string, onFailed: () => void) => {
    if (sending.current) return;
    if (guestPasswordError(typed)) {
      setFailure('wrongPassword');
      onFailed();
      return;
    }
    sending.current = true;
    setFailure(null);
    mutation.mutate(typed, {
      onSuccess: (opened) => {
        setPassword(typed);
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

  const expire = () => {
    setPassword(null);
    setNote(null);
    setFailure('expired');
  };

  const finishReply = () => {
    setPassword(null);
    setReplied(true);
  };

  return {
    note,
    password,
    failure,
    replied,
    opening: mutation.isPending,
    open,
    expire,
    finishReply,
  };
}
