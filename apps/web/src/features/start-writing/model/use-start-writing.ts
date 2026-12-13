'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { clearReturnTo, isSignedIn, setReturnTo } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useStartWriting() {
  const router = useRouter();
  return useCallback(() => {
    if (isSignedIn()) {
      clearReturnTo();
      router.push(routes.write);
      return;
    }
    setReturnTo(routes.write);
    router.push(routes.login);
  }, [router]);
}
