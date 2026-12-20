'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { invitationQuery } from '@/entities/friend';
import { readUid, readUserSeq } from '@/entities/user';
import { useUidSearch } from '@/features/send-friend-request';
import { useInviteLink } from '@/features/share-invite';

export function useFriendAdd() {
  const [open, setOpen] = useState(false);
  const invitation = useQuery({ ...invitationQuery(readUserSeq()), enabled: open });
  const code = invitation.data?.token ?? null;
  const invite = useInviteLink(code);
  const uidSearch = useUidSearch(readUid());

  const show = () => {
    invite.reset();
    uidSearch.reset();
    setOpen(true);
  };

  return {
    open,
    show,
    close: () => setOpen(false),
    invite,
    uidSearch,
    code,
    inviteFailed: invitation.isError,
    retryInvite: () => void invitation.refetch(),
  };
}

export type FriendAdd = ReturnType<typeof useFriendAdd>;
