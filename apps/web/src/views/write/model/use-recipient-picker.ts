import { useEffect, useRef, useState } from 'react';

import type { Mode } from './types';

export function useRecipientPicker() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('pick');
  const [query, setQuery] = useState('');
  const [directId, setDirectId] = useState('');
  const [idError, setIdError] = useState('');
  const [directSave, setDirectSave] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const directRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (mode === 'direct') directRef.current?.focus();
  }, [mode]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Node) || !rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const changeDirectId = (value: string) => {
    setDirectId(value);
    setIdError('');
  };

  return {
    open,
    setOpen,
    mode,
    setMode,
    query,
    setQuery,
    directId,
    setDirectId,
    changeDirectId,
    directValid: directId.trim() !== '',
    idError,
    setIdError,
    directSave,
    setDirectSave,
    rootRef,
    searchRef,
    directRef,
  };
}

export type RecipientPicker = ReturnType<typeof useRecipientPicker>;
