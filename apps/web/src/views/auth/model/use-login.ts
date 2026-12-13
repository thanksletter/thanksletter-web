'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { agreedTerms } from '@/entities/user';
import { agreeToTerms } from '@/features/agree-terms';
import { returnAfterLogin, signIn, startKakaoLogin } from '@/features/login';
import { routes } from '@/shared/config/routes';

const DEMO_NAME = '채원';

const isSuspendedDemo = () => new URLSearchParams(location.search).get('demo') === 'suspended';

export function useLogin() {
  const router = useRouter();
  const toast = useToast();
  const starting = useRef(false);
  const [termsOpen, setTermsOpen] = useState(false);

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
    if (isSuspendedDemo()) {
      signIn(DEMO_NAME, true);
      router.push(routes.suspended);
      return;
    }
    if (starting.current) return;
    starting.current = true;
    startKakaoLogin().catch((error: unknown) => {
      starting.current = false;
      toast.show(readErrorMessage(error));
    });
  };

  const start = () => (agreedTerms() ? goKakao() : setTermsOpen(true));

  const agreeTerms = () => {
    agreeToTerms();
    setTermsOpen(false);
    goKakao();
  };

  return { termsOpen, closeTerms: () => setTermsOpen(false), agreeTerms, start };
}
