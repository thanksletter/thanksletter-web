'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { agreedTerms } from '@/entities/user';
import { agreeToTerms } from '@/features/agree-terms';
import { returnAfterLogin, signIn } from '@/features/login';
import { routes } from '@/shared/config/routes';

const NEXT = `${routes.verify}?from=signup`;

export function useLogin() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const demoApplied = useRef(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [kakaoOpen, setKakaoOpen] = useState(false);
  const [name, setName] = useState('채원');
  const [agree, setAgree] = useState(true);
  const [suspended, setSuspended] = useState(false);

  useEffect(() => {
    const next = new URLSearchParams(location.search).get('next');
    if (next?.startsWith('/') && !next.startsWith('//')) returnAfterLogin(next);
  }, []);

  useEffect(() => {
    if (!kakaoOpen || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    nameRef.current?.focus();
    nameRef.current?.select();
  }, [kakaoOpen]);

  const openKakao = () => {
    if (!demoApplied.current) {
      demoApplied.current = true;
      setSuspended(new URLSearchParams(location.search).get('demo') === 'suspended');
    }
    setKakaoOpen(true);
  };

  const start = () => (agreedTerms() ? openKakao() : setTermsOpen(true));

  const agreeTerms = () => {
    agreeToTerms();
    setTermsOpen(false);
    openKakao();
  };

  const submit = () => {
    signIn(name, suspended);
    if (suspended) {
      router.push(routes.suspended);
      return;
    }
    router.replace(NEXT);
  };

  return {
    nameRef,
    termsOpen,
    closeTerms: () => setTermsOpen(false),
    agreeTerms,
    kakaoOpen,
    closeKakao: () => setKakaoOpen(false),
    start,
    name,
    setName,
    agree,
    setAgree,
    suspended,
    setSuspended,
    canSubmit: Boolean(name.trim()) && agree,
    submit,
  };
}
