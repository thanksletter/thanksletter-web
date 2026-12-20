'use client';

import { isUnauthorized } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { newFriendsMessage, syncFriends } from '@/entities/friend';
import {
  clearUser,
  fetchMe,
  hasLoginPending,
  isSignedIn,
  takeLoginPending,
  takeReturnTo,
} from '@/entities/user';
import { onSessionExpired } from '@/shared/api/session-expired';
import { routes } from '@/shared/config/routes';

import { loginErrorMessage } from './login-error';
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

  useEffect(() => {
    const loginError = takeLoginError();
    if (loginError !== null) {
      takeLoginPending();
      toast.show(loginErrorMessage(loginError));
    }
    const stopListening = onSessionExpired(clearUser);
    if (!isSignedIn() && !hasLoginPending()) return stopListening;
    let active = true;
    fetchMe()
      .then((profile) => {
        if (!active) return;
        if (!profile.termsAgreed) {
          clearUser();
          takeLoginPending();
          router.replace(routes.loginTerms);
          return;
        }
        signIn(profile.nickname, false, profile.userSeq, profile.uid);
        void syncFriends(profile.userSeq)
          .then((joined) => {
            const message = newFriendsMessage(joined);
            if (active && message) toast.show(message);
          })
          .catch(() => undefined);
        if (!takeLoginPending()) return;
        router.replace(takeReturnTo() ?? routes.home);
      })
      .catch((error: unknown) => {
        if (active && isUnauthorized(error)) clearUser();
      });
    return () => {
      active = false;
      stopListening();
    };
  }, [router, toast]);
}
