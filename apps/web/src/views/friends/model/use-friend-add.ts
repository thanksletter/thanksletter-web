'use client';

import { useState } from 'react';

import { readUid } from '@/entities/user';
import { useUidSearch } from '@/features/send-friend-request';
import { useInviteLink } from '@/features/share-invite';

export function useFriendAdd(code: string | null) {
  const [open, setOpen] = useState(false);
  const invite = useInviteLink(code);
  const uidSearch = useUidSearch(readUid());

  const show = () => {
    invite.reset();
    uidSearch.reset();
    setOpen(true);
  };

  return { open, show, close: () => setOpen(false), invite, uidSearch, code };
}

export type FriendAdd = ReturnType<typeof useFriendAdd>;
