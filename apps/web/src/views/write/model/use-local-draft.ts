import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { clearDraft, type Draft, handOffDraft, readDraft, saveDraft } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';

const SAVE_DELAY = 500;

function revertDraft(draft: Draft, fromServer: boolean) {
  if (!draft.draftId || readDraft()?.draftId !== draft.draftId) return;
  if (fromServer) clearDraft();
  else handOffDraft(draft);
}

export function useLocalDraft(draft: Draft, changed: boolean, fromServer: boolean) {
  const latest = useRef({ draft, changed });
  const [userSeq] = useState(readUserSeq);
  const edited = useRef(false);
  const active = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useLayoutEffect(() => {
    latest.current = { draft, changed };
    if (changed) edited.current = true;
  });

  const write = useCallback(() => {
    if (!active.current || userSeq !== readUserSeq()) return;
    if (latest.current.changed) saveDraft(latest.current.draft);
    else if (edited.current) revertDraft(latest.current.draft, fromServer);
  }, [userSeq, fromServer]);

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
