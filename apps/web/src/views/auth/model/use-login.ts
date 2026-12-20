'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useRef } from 'react';

import { returnAfterLogin, startKakaoLogin } from '@/features/login';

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

  const goKakao = () => {
    if (starting.current) return;
    starting.current = true;
    startKakaoLogin().catch((error: unknown) => {
      starting.current = false;
      toast.show(readErrorMessage(error));
    });
  };

  return { start: goKakao };
}
