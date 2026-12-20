'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';

import { clearAll, readUserSeq, withdrawUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useLeaveAccount() {
  const router = useRouter();
  const toast = useToast();

  const leave = async () => {
    const userSeq = readUserSeq();
    try {
      await withdrawUser();
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    clearAll(userSeq);
    router.push(routes.home);
  };

  return () => void leave();
}
