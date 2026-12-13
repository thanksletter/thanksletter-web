'use client';

import { useRouter } from 'next/navigation';

import { clearReturnTo, clearUser, logoutSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useLogout() {
  const router = useRouter();
  const leave = async (forget: boolean) => {
    await logoutSession().catch(() => null);
    clearUser();
    if (forget) clearReturnTo();
    router.push(routes.home);
  };
  return {
    logout: () => void leave(false),
    logoutAndForget: () => void leave(true),
  };
}
