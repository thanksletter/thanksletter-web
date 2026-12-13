'use client';

import { useEffect, useRef } from 'react';

import { onlyDigits } from '@/shared/lib/phone';

import { initialCodeLive } from './code-live';
import { useCodeFields } from './use-code-fields';
import { useCodeTimer } from './use-code-timer';
import { CODE_LENGTH, COMPLETE_DELAY, DEMO_CODE, MAX_ATTEMPTS } from './verify-config';

export function useCodeEntry(onVerified: () => void) {
  const codeRef = useRef<HTMLInputElement>(null);
  const codeBoxRef = useRef<HTMLDivElement>(null);
  const live = useRef(initialCodeLive());
  const verified = useRef(onVerified);

  useEffect(() => {
    verified.current = onVerified;
  });

  const fields = useCodeFields({ liveRef: live, codeRef, codeBoxRef });
  const timer = useCodeTimer({ liveRef: live, codeRef, fields });
  const { code, setCode, disabled, error, showError, focus } = fields;
  const { setCompleting, stopAutofill, stopTimer, lock, start } = timer;

  const reject = () => {
    live.current.attempts += 1;
    const left = MAX_ATTEMPTS - live.current.attempts;
    setCode('');
    if (left > 0) {
      showError(`인증번호가 맞지 않아요 (남은 횟수 ${left}회)`);
      focus();
      return;
    }
    lock(
      `인증번호를 ${MAX_ATTEMPTS}회 잘못 입력해 인증이 종료됐어요. 인증번호를 다시 받아 주세요.`,
    );
  };

  const confirm = () => {
    const state = live.current;
    if (state.complete || state.disabled || state.code.length !== CODE_LENGTH) return;
    stopAutofill();
    if (state.code !== DEMO_CODE) {
      reject();
      return;
    }
    stopTimer();
    codeRef.current?.blur();
    setCompleting(true);
    state.complete = window.setTimeout(() => {
      state.complete = 0;
      setCompleting(false);
      verified.current();
    }, COMPLETE_DELAY);
  };

  const change = (raw: string) => {
    stopAutofill();
    const value = onlyDigits(raw, CODE_LENGTH);
    setCode(value);
    if (value) showError('');
    if (value.length === CODE_LENGTH) confirm();
  };

  const resend = () => {
    start();
    focus();
  };

  return {
    codeRef,
    codeBoxRef,
    code,
    disabled,
    error,
    remaining: timer.remaining,
    warn: timer.warn,
    resendDisabled: timer.resendDisabled,
    canConfirm: !disabled && code.length === CODE_LENGTH && !timer.completing,
    start,
    reset: timer.reset,
    change,
    confirm,
    resend,
  };
}
