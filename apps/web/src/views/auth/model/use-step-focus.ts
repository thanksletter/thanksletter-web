'use client';

import { type RefObject, useEffect } from 'react';

import type { Step } from './verify-config';

export function useStepFocus(
  focusTarget: { step: Step } | null,
  phoneRef: RefObject<HTMLInputElement | null>,
  codeRef: RefObject<HTMLInputElement | null>,
) {
  useEffect(() => {
    if (focusTarget?.step === 'phone') phoneRef.current?.focus();
    if (focusTarget?.step === 'code') codeRef.current?.focus();
  }, [focusTarget, phoneRef, codeRef]);
}
