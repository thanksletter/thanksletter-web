'use client';

import { useState } from 'react';

import { useIdRequest } from '@/features/send-friend-request';
import { useInviteLink } from '@/features/share-invite';

export function useFriendAdd(code: string | null) {
  const [open, setOpen] = useState(false);
  const invite = useInviteLink(code);
  const idRequest = useIdRequest(() => open);

  const show = () => {
    invite.reset();
    idRequest.reset();
    setOpen(true);
  };

  return { open, show, close: () => setOpen(false), invite, idRequest, code };
}

export type FriendAdd = ReturnType<typeof useFriendAdd>;
