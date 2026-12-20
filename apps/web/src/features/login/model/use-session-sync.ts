'use client';

import { useQueryClient } from '@tanstack/react-query';
import { isUnauthorized } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { clearBlocked, clearFriends, newFriendsMessage, syncFriends } from '@/entities/friend';
import {
  clearUser,
  hasLoginPending,
  isSignedIn,
  myProfileQuery,
  takeLoginPending,
  takeReturnTo,
} from '@/entities/user';
import { onSessionExpired } from '@/shared/api/session-expired';
import { routes } from '@/shared/config/routes';
import { beginServerFieldsCheck } from '@/shared/lib/server-fields';
import { watchSession } from '@/shared/lib/session-user';

import { loginErrorMessage } from './login-error';
import { moveMemos, moveStatus } from './move-browser-values';
import { canceledReturn } from './return-after-login';
import { signIn } from './sign-in';

const LOGIN_ERROR_PARAM = 'loginError';

function takeLoginError() {
  const url = new URL(location.href);
  const code = url.searchParams.get(LOGIN_ERROR_PARAM);
  if (code === null) return null;
  url.searchParams.delete(LOGIN_ERROR_PARAM);
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  return code;
}

export function useSessionSync() {
  const router = useRouter();
  const toast = useToast();
  const client = useQueryClient();

  useEffect(() => {
    const loginError = takeLoginError();
    if (loginError !== null) {
      takeLoginPending();
      toast.show(loginErrorMessage(loginError));
    }
    const stopListening = onSessionExpired(() => {
      clearUser();
      clearFriends();
      clearBlocked();
    });
    const isSameSession = watchSession();
    if (!isSignedIn() && !hasLoginPending()) return stopListening;
    let active = true;
    let signedOut = false;
    const stopWatchingExpiry = onSessionExpired(() => {
      signedOut = true;
    });
    beginServerFieldsCheck();
    client
      .fetchQuery(myProfileQuery())
      .then((profile) => {
        if (!active || !isSameSession()) return;
        if (!profile.termsAgreed) {
          clearUser();
          takeLoginPending();
          router.replace(routes.loginTerms);
          return;
        }
        signIn(profile.nickname, false, profile.userSeq, profile.uid);
        const { queryKey } = myProfileQuery();
        client.setQueryData(queryKey, profile);
        void moveStatus(profile).then((statusMessage) => {
          if (statusMessage === null) return;
          client.setQueryData(
            queryKey,
            (saved) =>
              saved && (saved.statusMessage === null ? { ...saved, statusMessage } : saved),
          );
        });
        void syncFriends(profile.userSeq)
          .then((joined) => {
            const message = newFriendsMessage(joined);
            if (active && message) toast.show(message);
            return moveMemos(profile.userSeq);
          })
          .catch(() => undefined);
        if (!takeLoginPending()) return;
        router.replace(takeReturnTo() ?? routes.home);
      })
      .catch((error: unknown) => {
        if (!active || !signedOut || !isUnauthorized(error) || !takeLoginPending()) return;
        if (location.pathname === routes.home) router.replace(canceledReturn(takeReturnTo()));
      });
    return () => {
      active = false;
      stopListening();
      stopWatchingExpiry();
    };
  }, [router, toast, client]);
}
