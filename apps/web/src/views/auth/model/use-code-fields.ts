'use client';

import { type RefObject, useEffect, useState } from 'react';

import type { CodeLiveRef } from './code-live';

type FieldDeps = {
  liveRef: CodeLiveRef;
  codeRef: RefObject<HTMLInputElement | null>;
  codeBoxRef: RefObject<HTMLDivElement | null>;
};

export function useCodeFields({ liveRef, codeRef, codeBoxRef }: FieldDeps) {
  const [code, setCodeState] = useState('');
  const [disabled, setDisabledState] = useState(false);
  const [error, setError] = useState('');
  const [focusTick, setFocusTick] = useState(0);

  useEffect(() => {
    if (focusTick) codeRef.current?.focus();
  }, [focusTick, codeRef]);

  const focus = () => setFocusTick((tick) => tick + 1);

  const setCode = (value: string) => {
    liveRef.current.code = value;
    setCodeState(value);
  };

  const setDisabled = (value: boolean) => {
    liveRef.current.disabled = value;
    setDisabledState(value);
  };

  const showError = (message: string) => {
    setError(message);
    const box = codeBoxRef.current;
    if (!message || !box) return;
    box.removeAttribute('data-state');
    requestAnimationFrame(() => {
      box.dataset.state = 'error';
    });
  };

  return { code, setCode, disabled, setDisabled, error, showError, focus };
}

export type CodeFields = ReturnType<typeof useCodeFields>;
