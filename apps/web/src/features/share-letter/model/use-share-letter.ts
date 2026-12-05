import { useEffect, useRef, useState } from 'react';

import { copyLink } from '@/shared/lib/clipboard';

export function useShareLetter(link: string) {
  const [copiedOpen, setCopiedOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const fallbackRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const field = fallbackRef.current;
    if (!failed || !field) return;
    field.focus();
    field.setSelectionRange(0, field.value.length);
  }, [failed]);

  const share = async () => {
    if (!link) return;
    const copied = await copyLink(link);
    setFailed(!copied);
    if (copied) setCopiedOpen(true);
  };

  const reset = () => setFailed(false);

  return { copiedOpen, setCopiedOpen, failed, fallbackRef, share, reset };
}

export type LetterShare = ReturnType<typeof useShareLetter>;
