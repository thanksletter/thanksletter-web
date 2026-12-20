'use client';

import { useRouter } from 'next/navigation';

import { returnAfterLogin } from '@/features/login';
import { GUEST_NOTE_REPLY_PARAM, routes } from '@/shared/config/routes';

function replyReturnUrl() {
  const url = new URL(location.href);
  url.searchParams.set(GUEST_NOTE_REPLY_PARAM, '1');
  return url;
}

export function useGuestNoteLogin() {
  const router = useRouter();
  return () => {
    const back = replyReturnUrl();
    returnAfterLogin(back.href);
    router.push(`${routes.login}?next=${encodeURIComponent(`${back.pathname}${back.search}`)}`);
  };
}
