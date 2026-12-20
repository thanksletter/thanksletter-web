'use client';

import { useQuery } from '@tanstack/react-query';
import { readErrorMessage, readErrorStatus } from '@thanksletter/api';
import { useSearchParams } from 'next/navigation';

import { inviterQuery } from '@/entities/friend';
import { useDemoSession } from '@/entities/user';
import { useAcceptInvite } from '@/features/accept-invite';
import { returnAfterLogin } from '@/features/login';
import { useInviteCopy } from '@/features/share-invite';
import { writeTo } from '@/features/start-writing';
import { routes } from '@/shared/config/routes';

import {
  doneView,
  failedView,
  invalidView,
  type InviteView,
  inviteView,
  isInviteCode,
  signedOutView,
  toInviter,
} from './invite-state';

const INVALID_STATUSES = [400, 404];

const isInvalid = (error: unknown) => INVALID_STATUSES.includes(readErrorStatus(error) ?? 0);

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
    if (!validCode) return invalidView;
    if (!signedIn) return signedOutView;
    if (inviter && result) return doneView(inviter, result, preview);
    if (inviterResult.isError && isInvalid(inviterResult.error)) return invalidView;
    if (!inviter) return failedView;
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
    retry: () => void inviterResult.refetch(),
    write,
    loginHref: `${routes.login}?next=${encodeURIComponent(`${routes.friendsInvite}?${params.toString()}`)}`,
    login: () => returnAfterLogin(location.href),
    copy,
  };
}

export type InviteModel = ReturnType<typeof useInvite>;
