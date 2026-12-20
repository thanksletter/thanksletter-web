'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import {
  findUserByUid,
  normalizeUid,
  sendFriendRequest,
  UID_PATTERN,
  type UidMatch,
  UidSearchNotReadyError,
} from '@/entities/friend';

type UidResult = 'sent' | 'friend' | 'missing' | 'self' | 'notReady';

const UID_RESULT: Record<UidResult, (name?: string) => [string, string]> = {
  sent: (name) => ['친구 요청을 보냈어요', `${name} 님이 수락하면 친구가 돼요.`],
  friend: (name) => ['이미 친구예요', `${name} 님과 이미 친구예요.`],
  missing: () => ['존재하지 않는 UID예요', 'UID를 다시 확인해 주세요.'],
  self: () => ['내 UID예요', '친구의 UID를 입력해 주세요.'],
  notReady: () => [
    'UID 검색을 준비하고 있어요',
    '조금만 기다려 주세요. 곧 UID로 친구를 찾을 수 있어요.',
  ],
};

export function useUidSearch(myUid: string | undefined, onClosed?: () => void) {
  const [value, setValue] = useState('');
  const [person, setPerson] = useState<UidMatch | null>(null);
  const [result, setResult] = useState<[string, string]>(UID_RESULT.sent());
  const [resultOpen, setResultOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, bindInput] = useState<HTMLInputElement | null>(null);

  const uid = normalizeUid(value);
  const valid = UID_PATTERN.test(uid);

  const showResult = (kind: UidResult, name?: string) => {
    setResult(UID_RESULT[kind](name));
    setResultOpen(true);
  };

  const showError = (error: unknown) => {
    setResult(['요청하지 못했어요', readErrorMessage(error)]);
    setResultOpen(true);
  };

  const submit = async () => {
    if (!valid || busy) return;
    if (myUid && uid === normalizeUid(myUid)) {
      showResult('self');
      return;
    }
    setBusy(true);
    try {
      const found = await findUserByUid(uid);
      if (found) setPerson(found);
      else showResult('missing');
    } catch (error) {
      if (error instanceof UidSearchNotReadyError) showResult('notReady');
      else showError(error);
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    if (!person || busy) return;
    const target = person;
    setBusy(true);
    try {
      const sent = await sendFriendRequest(target.userSeq);
      setValue('');
      showResult(sent === 'FRIEND' ? 'friend' : 'sent', target.name);
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
      setPerson(null);
    }
  };

  const closeConfirm = () => {
    setPerson(null);
    input?.focus();
  };

  const closeResult = () => {
    setResultOpen(false);
    input?.focus();
    onClosed?.();
  };

  return {
    value,
    setValue,
    valid,
    busy,
    person,
    confirmOpen: person !== null,
    result,
    resultOpen,
    bindInput,
    submit: () => void submit(),
    confirm: () => void confirm(),
    closeConfirm,
    closeResult,
    reset: () => setValue(''),
  };
}

export type UidSearchState = ReturnType<typeof useUidSearch>;
