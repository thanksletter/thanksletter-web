'use client';

import { useQuery } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useSearchParams } from 'next/navigation';

import { inviterQuery } from '@/entities/friend';
import { useDemoSession } from '@/entities/user';
import { useAcceptInvite } from '@/features/accept-invite';
import { returnAfterLogin } from '@/features/login';
import { useInviteCopy } from '@/features/share-invite';
import { writeTo } from '@/features/start-writing';

import {
  doneView,
  invalidView,
  type InviteView,
  inviteView,
  isInviteCode,
  signedOutView,
  toInviter,
} from './invite-state';

export function useInvite() {
  const params = useSearchParams();
  const code = params.get('code') ?? '';
  const preview = params.has('preview');
  const session = useDemoSession();
  const signedIn = Boolean(session?.signedIn);
  const validCode = isInviteCode(code);
  const inviterResult = useQuery({ ...inviterQuery(code), enabled: signedIn && validCode });
  const copy = useInviteCopy(code);
  const { result, error, pending, accept } = useAcceptInvite({ code, preview });
  const inviter = inviterResult.data ? toInviter(inviterResult.data) : null;
  const ready = session !== null && (!signedIn || !validCode || !inviterResult.isPending);

  const readView = (): InviteView => {
    if (!validCode || inviterResult.isError) return invalidView;
    if (!signedIn || !inviter) return signedOutView;
    if (result) return doneView(inviter, result, preview);
    const view = inviteView(inviter, preview);
    return error ? { ...view, body: readErrorMessage(error) } : view;
  };

  const write = () => {
    if (!inviter) return;
    writeTo({ name: inviter.name, uid: inviter.uid, tone: inviter.tone });
  };

  return {
    ready,
    view: ready ? readView() : null,
    inviter,
    preview,
    signedIn,
    pending,
    accept,
    write,
    login: () => returnAfterLogin(location.href),
    copy,
  };
}

export type InviteModel = ReturnType<typeof useInvite>;
