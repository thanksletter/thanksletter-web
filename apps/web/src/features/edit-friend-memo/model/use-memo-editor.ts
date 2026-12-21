'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useCallback, useEffect, useState } from 'react';

import { type Friend, readMemo } from '@/entities/friend';
import { SaveBusyError } from '@/shared/lib/save-lock';

import { saveFriendMemo } from './save-friend-memo';

export function useMemoEditor(onSaved: () => void) {
  const toast = useToast();
  const [target, setTarget] = useState<Friend | null>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [version, setVersion] = useState(0);
  const [input, bindInput] = useState<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) input?.focus();
  }, [open, input]);

  const start = (friend: Friend) => {
    setTarget(friend);
    setText(readMemo(friend.id));
    setOpen(true);
  };

  const save = () => {
    if (!target) return;
    const refresh = () => setVersion((value) => value + 1);
    saveFriendMemo(target, text.trim())
      .then(onSaved, (error: unknown) =>
        toast.show(error instanceof SaveBusyError ? error.message : readErrorMessage(error)),
      )
      .finally(refresh);
    setOpen(false);
    refresh();
  };

  const memoOf = useCallback((id: string) => (version >= 0 ? readMemo(id) : ''), [version]);

  const close = () => setOpen(false);

  return { open, text, setText, bindInput, start, save, close, memoOf };
}

export type MemoEditor = ReturnType<typeof useMemoEditor>;
