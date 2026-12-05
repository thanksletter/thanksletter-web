'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useDemoSession } from '@/entities/user';
import { returnAfterLogin } from '@/features/login';
import { routes } from '@/shared/config/routes';

export function useSignInGuard() {
  const session = useDemoSession();
  const router = useRouter();
  const signedOut = session !== null && !session.signedIn;

  useEffect(() => {
    if (!signedOut) return;
    returnAfterLogin(location.href);
    router.replace(routes.login);
  }, [signedOut, router]);

  return session?.signedIn === true;
}
