import { isUnauthorized } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import { logoutSession } from '@/entities/user';

const LOGOUT_ERROR = '로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.';

export function useEndSession() {
  const toast = useToast();
  return async () => {
    try {
      await logoutSession();
      return true;
    } catch (error) {
      if (isUnauthorized(error)) return true;
      toast.show(LOGOUT_ERROR);
      return false;
    }
  };
}
