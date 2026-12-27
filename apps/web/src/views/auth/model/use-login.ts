'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useRef } from 'react';

import type { SocialProvider } from '@/entities/user';
import { returnAfterLogin, startSocialLogin } from '@/features/login';

export function useLogin() {
  const toast = useToast();
  const starting = useRef(false);

  useEffect(() => {
    const next = new URLSearchParams(location.search).get('next');
    if (next?.startsWith('/') && !next.startsWith('//')) returnAfterLogin(next);
  }, []);

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) starting.current = false;
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const start = (provider: SocialProvider) => {
    if (starting.current) return;
    starting.current = true;
    startSocialLogin(provider).catch((error: unknown) => {
      starting.current = false;
      toast.show(readErrorMessage(error));
    });
  };

  return { startKakao: () => start('kakao'), startGoogle: () => start('google') };
}
