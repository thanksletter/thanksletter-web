'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { syncFriends } from '@/entities/friend';
import {
  clearReturnTo,
  fetchMe,
  markLoginPending,
  myProfileQuery,
  peekReturnTo,
} from '@/entities/user';
import { useAgreeTerms } from '@/features/agree-terms';
import { befriendLinkOwner } from '@/features/befriend-paper-owner';
import { useCancelSignUp } from '@/features/cancel-sign-up';
import { applyMovedStatus, moveMemos, moveStatus, signIn } from '@/features/login';
import { routes } from '@/shared/config/routes';
import { watchSession } from '@/shared/lib/session-user';
import { markFromSite } from '@/shared/lib/site-history';

import { guestNoteReplyReturn } from './guest-note-reply-return';
import { rollingLinkToken } from './rolling-link-token';

export function useTermsConsent() {
  const router = useRouter();
  const client = useQueryClient();
  const toast = useToast();

  useEffect(markFromSite, []);

  const enterService = async () => {
    const profile = await fetchMe();
    signIn(profile.nickname, false, profile.userSeq, profile.uid);
    client.setQueryData(myProfileQuery().queryKey, profile);
    void moveStatus(profile).then((statusMessage) => applyMovedStatus(client, statusMessage));
    const synced = syncFriends()
      .then(() => moveMemos(profile.userSeq))
      .catch(() => undefined);
    const back = peekReturnTo();
    const linkToken = rollingLinkToken(back);
    if (linkToken) {
      const isSameSession = watchSession();
      void synced
        .then(() => (isSameSession() ? befriendLinkOwner(client, linkToken) : null))
        .then((result) => {
          if (result?.kind === 'added') toast.show(result.message);
        });
    }
    const replyReturn = guestNoteReplyReturn(back);
    if (replyReturn === null) {
      router.replace(routes.welcome);
      return;
    }
    clearReturnTo();
    router.replace(replyReturn);
  };

  const agreement = useAgreeTerms(() =>
    enterService().catch(() => {
      markLoginPending();
      location.replace(routes.home);
    }),
  );
  const cancellation = useCancelSignUp();
  const deciding = agreement.pending || cancellation.pending;

  return {
    agree: () => {
      if (!deciding) agreement.agree();
    },
    decline: () => {
      if (!deciding) cancellation.cancel();
    },
  };
}
