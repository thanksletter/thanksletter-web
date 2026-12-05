'use client';

import { type RefObject, useState } from 'react';

import type { CodeLiveRef } from './code-live';
import type { CodeFields } from './use-code-fields';
import {
  AUTOFILL_DELAY,
  AUTOFILL_STEP,
  CODE_LENGTH,
  DEMO_CODE,
  EXPIRE_SECONDS,
  RESEND_SECONDS,
  WARN_SECONDS,
} from './verify-config';

type TimerDeps = {
  liveRef: CodeLiveRef;
  codeRef: RefObject<HTMLInputElement | null>;
  fields: CodeFields;
};

export function useCodeTimer({ liveRef, codeRef, fields }: TimerDeps) {
  const { setCode, setDisabled, showError } = fields;
  const [remaining, setRemaining] = useState(EXPIRE_SECONDS);
  const [warn, setWarn] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(true);
  const [completing, setCompleting] = useState(false);

  const stopAutofill = () => {
    clearTimeout(liveRef.current.autofill);
    liveRef.current.autofill = 0;
  };

  const stopTimer = () => {
    clearInterval(liveRef.current.ticker);
    liveRef.current.ticker = 0;
    stopAutofill();
  };

  const reset = () => {
    stopTimer();
    clearTimeout(liveRef.current.complete);
    liveRef.current.complete = 0;
    setCompleting(false);
  };

  const lock = (message: string) => {
    stopTimer();
    setDisabled(true);
    setResendDisabled(false);
    showError(message);
  };

  const autofill = (index: number) => {
    if (liveRef.current.disabled || liveRef.current.code.length !== index) return;
    setCode(DEMO_CODE.slice(0, index + 1));
    if (index + 1 < CODE_LENGTH) {
      liveRef.current.autofill = window.setTimeout(() => autofill(index + 1), AUTOFILL_STEP);
    } else {
      codeRef.current?.blur();
    }
  };

  const tick = () => {
    const now = Date.now();
    const left = Math.max(Math.ceil((liveRef.current.expiresAt - now) / 1000), 0);
    setRemaining(left);
    if (left <= WARN_SECONDS) setWarn(true);
    setResendDisabled(now < liveRef.current.resendAt);
    if (left <= 0) lock('인증번호가 만료됐어요. 다시 받아 주세요.');
  };

  const start = () => {
    reset();
    const now = Date.now();
    liveRef.current.expiresAt = now + EXPIRE_SECONDS * 1000;
    liveRef.current.resendAt = now + RESEND_SECONDS * 1000;
    liveRef.current.attempts = 0;
    setRemaining(EXPIRE_SECONDS);
    setWarn(false);
    setResendDisabled(true);
    setDisabled(false);
    setCode('');
    showError('');
    liveRef.current.ticker = window.setInterval(tick, 1000);
    liveRef.current.autofill = window.setTimeout(() => autofill(0), AUTOFILL_DELAY);
  };

  return {
    remaining,
    warn,
    resendDisabled,
    completing,
    setCompleting,
    stopAutofill,
    stopTimer,
    reset,
    lock,
    start,
  };
}
