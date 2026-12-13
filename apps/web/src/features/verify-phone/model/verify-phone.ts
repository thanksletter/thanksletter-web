import { markVerified, takeReturnTo } from '@/entities/user';

export function verifyPhone(digits: string) {
  markVerified(digits);
  return takeReturnTo();
}

export const skipVerify = () => takeReturnTo();
