'use client';

import { isUnauthorized } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';

import { clearReturnTo, clearUser, logoutSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';

const LOGOUT_ERROR = '로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.';

export function useLogout() {
  const router = useRouter();
  const toast = useToast();
  const leave = async (forget: boolean) => {
    try {
      await logoutSession();
    } catch (error) {
      if (!isUnauthorized(error)) {
        toast.show(LOGOUT_ERROR);
        return;
      }
    }
    clearUser();
    if (forget) clearReturnTo();
    router.push(routes.home);
  };
  return {
    logout: () => void leave(false),
    logoutAndForget: () => void leave(true),
  };
}
