'use client';

import { useSearchParams } from 'next/navigation';

import { readUser, useDemoSession } from '@/entities/user';
import { useAcceptInvite } from '@/features/accept-invite';
import { returnAfterLogin } from '@/features/login';
import { useInviteCopy } from '@/features/share-invite';
import { writeTo } from '@/features/start-writing';

import { doneView, findInviter, inviteView } from './invite-state';
import { useFriends } from './use-friends';

export function useInvite() {
  const params = useSearchParams();
  const code = params.get('code') ?? '';
  const preview = params.has('preview');
  const data = useFriends();
  const session = useDemoSession();
  const copy = useInviteCopy(code);
  const inviter = data && session ? findInviter(code, data, readUser().name) : null;
  const ready = Boolean(data && session);
  const { accepted, accept } = useAcceptInvite({ code, inviter, preview });
  const view =
    accepted && inviter
      ? doneView(inviter, preview)
      : data
        ? inviteView(inviter, data, preview)
        : null;

  const write = () => {
    if (!inviter) return;
    writeTo({ name: inviter.name, uid: inviter.uid, tone: inviter.tone });
  };

  return {
    ready,
    view,
    inviter,
    preview,
    signedIn: preview || Boolean(session?.signedIn),
    accept,
    write,
    login: () => returnAfterLogin(location.href),
    copy,
  };
}

export type InviteModel = ReturnType<typeof useInvite>;
