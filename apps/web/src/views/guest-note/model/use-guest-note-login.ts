'use client';

import { useRouter } from 'next/navigation';

import { returnAfterLogin } from '@/features/login';
import { routes } from '@/shared/config/routes';

export function useGuestNoteLogin() {
  const router = useRouter();
  return () => {
    returnAfterLogin(location.href);
    router.push(
      `${routes.login}?next=${encodeURIComponent(`${location.pathname}${location.search}`)}`,
    );
  };
}
