'use client';

import { useRouter } from 'next/navigation';

import { clearReturnTo, clearUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useLogout() {
  const router = useRouter();
  return {
    logout: () => {
      clearUser();
      router.push(routes.home);
    },
    logoutAndForget: () => {
      clearUser();
      clearReturnTo();
      router.push(routes.home);
    },
  };
}
