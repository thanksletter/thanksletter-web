'use client';

import { useState } from 'react';

import { checkRequestById, type Member, sendRequest } from '@/entities/friend';
import { normalizeUserId, readUserId, USER_ID_PATTERN } from '@/entities/user';

type IdResult = 'sent' | 'missing' | 'self' | 'friend' | 'requested';

const ID_REQUEST_RESULT: Record<IdResult, (name?: string) => [string, string]> = {
  sent: (name) => ['친구 요청을 보냈어요', `${name} 님이 수락하면 친구가 돼요.`],
  missing: () => ['존재하지 않는 ID예요', 'ID를 다시 확인해 주세요.'],
  self: () => ['내 ID예요', '친구의 ID를 입력해 주세요.'],
  friend: (name) => ['이미 친구예요', `${name} 님과 이미 친구예요.`],
  requested: (name) => ['이미 친구 요청을 보냈어요', `${name} 님이 수락할 때까지 기다려 주세요.`],
};

export function useIdRequest(isAddOpen: () => boolean) {
  const [value, setValue] = useState('');
  const [person, setPerson] = useState<Member | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<[string, string]>(ID_REQUEST_RESULT.sent());
  const [resultOpen, setResultOpen] = useState(false);
  const [input, bindInput] = useState<HTMLInputElement | null>(null);

  const valid = USER_ID_PATTERN.test(normalizeUserId(value));

  const showResult = (kind: IdResult, target?: Member) => {
    setResult(ID_REQUEST_RESULT[kind](target?.name));
    setResultOpen(true);
  };

  const submit = () => {
    const id = normalizeUserId(value);
    if (!USER_ID_PATTERN.test(id)) return;
    const check = checkRequestById(id, readUserId());
    if (check.result === 'member') {
      setPerson(check.person);
      setConfirmOpen(true);
      return;
    }
    showResult(check.result, 'person' in check ? check.person : undefined);
  };

  const confirm = () => {
    if (!person) return;
    setPerson(null);
    sendRequest(person);
    setValue('');
    setConfirmOpen(false);
    showResult('sent', person);
  };

  const closeConfirm = () => {
    setConfirmOpen(false);
    setPerson(null);
    if (isAddOpen() && !resultOpen) input?.focus();
  };

  const closeResult = () => {
    setResultOpen(false);
    if (isAddOpen()) input?.focus();
  };

  return {
    value,
    setValue,
    valid,
    person,
    confirmOpen,
    result,
    resultOpen,
    bindInput,
    submit,
    confirm,
    closeConfirm,
    closeResult,
    reset: () => setValue(''),
  };
}

export type IdRequestState = ReturnType<typeof useIdRequest>;
