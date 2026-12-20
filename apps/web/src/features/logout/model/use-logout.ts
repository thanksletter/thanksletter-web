'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { clearBlocked, clearFriends } from '@/entities/friend';
import { clearReturnTo, clearUser, logoutSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const leave = async (forget: boolean) => {
    await logoutSession().catch(() => null);
    clearUser();
    clearFriends();
    clearBlocked();
    queryClient.clear();
    if (forget) clearReturnTo();
    router.push(routes.home);
  };
  return {
    logout: () => void leave(false),
    logoutAndForget: () => void leave(true),
  };
}
