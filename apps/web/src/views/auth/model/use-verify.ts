'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';

import { formatPhone } from '@/shared/lib/phone';
import { useGoBack } from '@/shared/lib/use-go-back';

import { useCodeEntry } from './use-code-entry';
import { usePhoneEntry } from './use-phone-entry';
import { usePrivacyConsent } from './use-privacy-consent';
import { useStepFocus } from './use-step-focus';
import { useVerifyFinish } from './use-verify-finish';
import { useVerifyHistory } from './use-verify-history';
import { EXIT_TO, INITIAL_PHONE, type Step, toFrom } from './verify-config';
import { historyStep, pushStep, stepOf } from './verify-history';

export function useVerify() {
  const router = useRouter();
  const goBack = useGoBack();
  const from = toFrom(useSearchParams().get('from'));
  const live = useRef({ step: 'phone', requested: '' });
  const [step, setStepState] = useState<Step>('phone');
  const [focusTarget, setFocusTarget] = useState<{ step: Step } | null>(null);
  const [sentTo, setSentTo] = useState(INITIAL_PHONE);
  const [helpOpen, setHelpOpen] = useState(false);
  const succeedRef = useRef(() => {});
  const code = useCodeEntry(() => succeedRef.current());
  const phone = usePhoneEntry(code.reset);

  const setStep = (next: Step) => {
    live.current.step = next;
    setStepState(next);
    setFocusTarget({ step: next });
  };

  const leaveCode = () => {
    if (historyStep() === 'code') {
      history.back();
      return;
    }
    code.reset();
    setStep('phone');
  };

  const sendCode = () => {
    live.current.requested = phone.digits;
    setSentTo(formatPhone(phone.digits));
    if (historyStep() !== 'code') pushStep('code');
    setStep('code');
    code.start();
  };

  const requested = () => live.current.requested;
  const { done, succeed, skip } = useVerifyFinish({ from, phone, requested, leaveCode, setStep });
  const privacy = usePrivacyConsent(sendCode);

  const stepBack = () => {
    if (live.current.step === 'code') leaveCode();
    else if (from === 'signup' && live.current.step === 'phone') skip();
    else goBack(EXIT_TO[from]);
  };

  const onPopState = (event: PopStateEvent) => {
    const next = stepOf(event.state) ?? 'phone';
    if (next === live.current.step) return;
    if (live.current.step === 'done') {
      router.replace(EXIT_TO[from]);
      return;
    }
    if (next === 'phone') {
      code.reset();
      setStep('phone');
    }
  };

  useVerifyHistory({ from, succeed, succeedRef, onPopState, reset: code.reset });
  useStepFocus(focusTarget, phone.phoneRef, code.codeRef);

  return {
    from,
    step,
    sentTo,
    done,
    phone,
    code,
    ...privacy,
    helpOpen,
    openHelp: () => setHelpOpen(true),
    closeHelp: () => setHelpOpen(false),
    skip,
    stepBack,
  };
}
