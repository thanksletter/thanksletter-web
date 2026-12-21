import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import { friendKeys } from '@/entities/friend';
import type { RollingNote } from '@/entities/rolling-paper';
import { readUserSeq, useMyStatus } from '@/entities/user';
import { requestMember } from '@/features/send-friend-request';
import { useWriteTo } from '@/features/start-writing';

import { type ProfileView, profileView } from './people';
import type { Dialogs } from './use-dialogs';

type ProfileDeps = { dialogs: Dialogs; notify: (text: string) => void };

export function useAuthorProfile({ dialogs, notify }: ProfileDeps) {
  const writeTo = useWriteTo();
  const queryClient = useQueryClient();
  const myStatus = useMyStatus();
  const [note, setNote] = useState<RollingNote | null>(null);
  const profile: ProfileView | null = note && profileView(note, myStatus);
  const request = useMutation({
    mutationFn: requestMember,
    onSuccess: (message) => {
      notify(message);
      void queryClient.invalidateQueries({ queryKey: friendKeys.noteRecipients(readUserSeq()) });
    },
    onError: (error) => notify(readErrorMessage(error)),
  });

  function openProfile(target: RollingNote) {
    setNote(target);
    dialogs.openDialog('profile');
  }

  function profileAction() {
    if (!profile?.action || profile.uid === null) return;
    const { uid, name, tone } = profile;
    if (profile.action.mode === 'write') {
      writeTo({ name, uid, tone });
      return;
    }
    dialogs.closeDialog('profile');
    if (!request.isPending) request.mutate({ uid, name, tone });
  }

  return { profile, openProfile, profileAction };
}
