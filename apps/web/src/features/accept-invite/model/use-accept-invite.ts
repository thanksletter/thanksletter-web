'use client';

import { useState } from 'react';

import { readFriends, saveFriends } from '@/entities/friend';

type Inviter = { name: string; uid: string; tone: number };

type AcceptInviteOptions = { code: string; inviter: Inviter | null; preview: boolean };

export function useAcceptInvite({ code, inviter, preview }: AcceptInviteOptions) {
  const [accepted, setAccepted] = useState(false);

  const accept = () => {
    if (!inviter) return;
    if (!preview) {
      const next = readFriends();
      next.friends.push({
        id: `f-${code}`,
        name: inviter.name,
        uid: inviter.uid,
        tone: inviter.tone,
        sub: '방금 친구가 됐어요',
      });
      saveFriends(next);
    }
    setAccepted(true);
  };

  return { accepted, accept };
}
