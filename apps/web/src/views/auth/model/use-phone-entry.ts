'use client';

import { useRef, useState } from 'react';

import { formatPhone, isPhone, onlyDigits } from '@/shared/lib/phone';

import { INITIAL_PHONE, PHONE_LENGTH } from './verify-config';

export function usePhoneEntry(onEdit: () => void) {
  const phoneRef = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState(INITIAL_PHONE);
  const [taken, setTaken] = useState(false);
  const digits = onlyDigits(phone, PHONE_LENGTH);

  const change = (value: string) => {
    onEdit();
    setPhone(formatPhone(onlyDigits(value, PHONE_LENGTH)));
    setTaken(false);
  };

  const clear = () => {
    change('');
    phoneRef.current?.focus();
  };

  const retry = () => {
    setPhone('');
    setTaken(false);
    phoneRef.current?.focus();
  };

  return {
    phoneRef,
    phone,
    digits,
    taken,
    canRequest: isPhone(digits),
    markTaken: () => setTaken(true),
    change,
    clear,
    retry,
  };
}

export type PhoneEntry = ReturnType<typeof usePhoneEntry>;
