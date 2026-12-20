import { useEffect, useRef, useState } from 'react';

import { signOf } from './text-limit';

export function useSign(initial: string, userName: string) {
  const [sign, setSign] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const current = editing ? signOf(value, userName) : sign;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [editing]);

  const startEdit = () => {
    setValue(sign);
    setEditing(true);
  };

  const apply = () => {
    setSign(current);
    setEditing(false);
  };

  const cancel = () => setEditing(false);

  return { sign, current, editing, value, setValue, inputRef, startEdit, apply, cancel };
}

export type SignEditor = ReturnType<typeof useSign>;
