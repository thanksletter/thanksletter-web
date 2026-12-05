'use client';

import { useRouter } from 'next/navigation';
import { type RefObject, useEffect, useRef } from 'react';

import { moveLegacyReturn } from '@/features/login';

import { EXIT_TO, type From } from './verify-config';
import { historyStep } from './verify-history';

type HistoryDeps = {
  from: From;
  succeed: () => void;
  succeedRef: RefObject<() => void>;
  onPopState: (event: PopStateEvent) => void;
  reset: () => void;
};

export function useVerifyHistory({ from, succeed, succeedRef, onPopState, reset }: HistoryDeps) {
  const router = useRouter();
  const handlers = useRef({ onPopState, reset });
  useEffect(() => {
    succeedRef.current = succeed;
    handlers.current = { onPopState, reset };
  });

  useEffect(() => {
    if (historyStep() === 'done') {
      router.replace(EXIT_TO[from]);
      return;
    }
    moveLegacyReturn();
    const listener = (event: PopStateEvent) => handlers.current.onPopState(event);
    window.addEventListener('popstate', listener);
    return () => {
      window.removeEventListener('popstate', listener);
      handlers.current.reset();
    };
  }, [router, from]);
}
