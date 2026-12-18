'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { acceptFriendInvitation, type FriendRequestResult } from '@/entities/friend';

type AcceptInviteOptions = { code: string; preview: boolean };

export function useAcceptInvite({ code, preview }: AcceptInviteOptions) {
  const [previewAccepted, setPreviewAccepted] = useState(false);
  const mutation = useMutation({ mutationFn: () => acceptFriendInvitation(code) });

  const accept = () => {
    if (preview) {
      setPreviewAccepted(true);
      return;
    }
    mutation.mutate();
  };

  const result: FriendRequestResult | null = previewAccepted ? 'FRIEND' : (mutation.data ?? null);

  return { result, error: mutation.error, pending: mutation.isPending, accept };
}
