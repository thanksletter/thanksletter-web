'use client';

import { useRouter } from 'next/navigation';

import { clearReturnTo, clearUser, logoutSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { useLogoutFailure } from './use-logout-failure';

export function useLogout() {
  const handleFailure = useLogoutFailure();
  const router = useRouter();
  const leave = async (forget: boolean) => {
    if (!(await logoutSession().then(() => true, handleFailure))) return;
    clearUser();
    if (forget) clearReturnTo();
    router.push(routes.home);
  };
  return {
    logout: () => void leave(false),
    logoutAndForget: () => void leave(true),
  };
}
