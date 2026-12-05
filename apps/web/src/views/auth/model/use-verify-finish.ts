'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { skipVerify, verifyPhone } from '@/features/verify-phone';

import { type DoneContent, INITIAL_DONE, receivedDone, welcomeDone } from './done-content';
import type { PhoneEntry } from './use-phone-entry';
import { type From, SEND_NEXT, type Step, TAKEN_NUMBER } from './verify-config';
import { historyStep, replaceStep } from './verify-history';

type FinishDeps = {
  from: From;
  phone: PhoneEntry;
  requested: () => string;
  leaveCode: () => void;
  setStep: (next: Step) => void;
};

export function useVerifyFinish({ from, phone, requested, leaveCode, setStep }: FinishDeps) {
  const router = useRouter();
  const [done, setDone] = useState<DoneContent>(INITIAL_DONE);

  const succeed = () => {
    const digits = requested();
    if (digits === TAKEN_NUMBER) {
      phone.markTaken();
      leaveCode();
      return;
    }
    const back = verifyPhone(digits);
    if (from === 'send') {
      router.replace(SEND_NEXT);
      return;
    }
    if (back) {
      router.replace(back);
      return;
    }
    if (historyStep() === 'code') replaceStep('done');
    setDone(from === 'signup' ? welcomeDone() : receivedDone());
    setStep('done');
  };

  const skip = () => {
    const back = skipVerify();
    if (back) {
      const url = new URL(back, location.href);
      url.searchParams.delete('action');
      router.push(url.pathname + url.search + url.hash);
      return;
    }
    setDone(welcomeDone('번호 인증은 내 정보에서 언제든 할 수 있어요.'));
    replaceStep('done');
    setStep('done');
  };

  return { done, succeed, skip };
}
