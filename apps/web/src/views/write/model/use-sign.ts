import { useEffect, useRef, useState } from 'react';

export function useSign(initial: string, userName: string, onChange: () => void) {
  const [sign, setSign] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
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
    setSign(value.trim() || userName);
    setEditing(false);
    onChange();
  };

  const cancel = () => setEditing(false);

  return { sign, setSign, editing, value, setValue, inputRef, startEdit, apply, cancel };
}

export type SignEditor = ReturnType<typeof useSign>;
