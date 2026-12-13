'use client';

import { useRouter } from 'next/navigation';

import { clearAll } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useLeaveAccount() {
  const router = useRouter();
  return () => {
    clearAll();
    router.push(routes.home);
  };
}
