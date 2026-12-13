'use client';

import { useCallback, useEffect, useState } from 'react';

import { type Friend, readMemo, saveMemo } from '@/entities/friend';

export function useMemoEditor(onSaved: () => void) {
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
    saveMemo(target.id, text.trim());
    setOpen(false);
    setVersion((value) => value + 1);
    onSaved();
  };

  const memoOf = useCallback((id: string) => (version >= 0 ? readMemo(id) : ''), [version]);

  const close = () => setOpen(false);

  return { open, text, setText, bindInput, start, save, close, memoOf };
}

export type MemoEditor = ReturnType<typeof useMemoEditor>;
