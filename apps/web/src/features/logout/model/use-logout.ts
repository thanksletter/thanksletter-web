'use client';

import { useRouter } from 'next/navigation';

import { clearReturnTo, clearUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { useEndSession } from './use-end-session';

export function useLogout() {
  const endSession = useEndSession();
  const router = useRouter();
  const leave = async (forget: boolean) => {
    if (!(await endSession())) return;
    clearUser();
    if (forget) clearReturnTo();
    router.push(routes.home);
  };
  return {
    logout: () => void leave(false),
    logoutAndForget: () => void leave(true),
  };
}
