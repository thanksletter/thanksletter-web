'use client';

import { isUnauthorized } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { syncFriends } from '@/entities/friend';
import {
  clearUser,
  fetchMe,
  isVerified,
  takeLoginPending,
  takeReturnTo,
  type UserProfile,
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

function nextAfterLogin(profile: UserProfile) {
  if (!profile.phoneVerified && !isVerified()) return `${routes.verify}?from=signup`;
  return takeReturnTo() ?? routes.home;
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
    let active = true;
    const stopListening = onSessionExpired(clearUser);
    fetchMe()
      .then((profile) => {
        if (!active) return;
        signIn(profile.nickname, false);
        void syncFriends().catch(() => undefined);
        if (takeLoginPending()) router.replace(nextAfterLogin(profile));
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
