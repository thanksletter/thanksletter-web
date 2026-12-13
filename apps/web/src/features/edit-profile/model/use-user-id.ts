import { useState } from 'react';

import {
  changeUserId,
  isTakenUserId,
  nextUserIdChange,
  normalizeUserId,
  readUserId,
  USER_ID_COOLDOWN_DAYS,
  USER_ID_PATTERN,
} from '@/entities/user';

const formatDate = (date: Date) => `${date.getMonth() + 1}월 ${date.getDate()}일`;

export function idNotice(lock: Date | null) {
  return lock
    ? `${formatDate(lock)}부터 다시 바꿀 수 있어요. ID는 ${USER_ID_COOLDOWN_DAYS}일에 한 번만 바꿀 수 있어요.`
    : `ID를 바꾸면 ${USER_ID_COOLDOWN_DAYS}일 동안 다시 바꿀 수 없어요.`;
}

export function useUserId() {
  const [userId, setUserId] = useState(readUserId);
  const [takenId, setTakenId] = useState<string | null>(null);

  const canSave = (value: string) => {
    const next = normalizeUserId(value);
    return nextUserIdChange() === null && USER_ID_PATTERN.test(next) && next !== readUserId();
  };

  const save = (value: string) => {
    if (!canSave(value)) return false;
    const next = normalizeUserId(value);
    if (isTakenUserId(next)) {
      setTakenId(next);
      return false;
    }
    changeUserId(next);
    setUserId(next);
    return true;
  };

  return {
    userId,
    takenId,
    readLock: nextUserIdChange,
    canSave,
    save,
    clearTaken: () => setTakenId(null),
  };
}
