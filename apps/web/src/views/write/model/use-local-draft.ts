import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { type Draft, saveDraft } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';

const SAVE_DELAY = 500;

export function useLocalDraft(draft: Draft, changed: boolean) {
  const latest = useRef({ draft, changed });
  const [userSeq] = useState(readUserSeq);
  const active = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useLayoutEffect(() => {
    latest.current = { draft, changed };
  });

  const write = useCallback(() => {
    if (!active.current || userSeq !== readUserSeq()) return;
    if (latest.current.changed) saveDraft(latest.current.draft);
  }, [userSeq]);

  useEffect(() => {
    timer.current = setTimeout(write, SAVE_DELAY);
    return () => clearTimeout(timer.current);
  });

  useEffect(() => {
    window.addEventListener('pagehide', write);
    return () => window.removeEventListener('pagehide', write);
  }, [write]);

  const stop = useCallback(() => {
    active.current = false;
    clearTimeout(timer.current);
  }, []);

  return { stop };
}

export type LocalDraft = ReturnType<typeof useLocalDraft>;
