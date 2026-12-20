import { isUnauthorized } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

const LOGOUT_ERROR = '로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.';

export function useLogoutFailure() {
  const toast = useToast();
  return (error: unknown) => {
    const signedOut = isUnauthorized(error);
    if (!signedOut) toast.show(LOGOUT_ERROR);
    return signedOut;
  };
}
