import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { type Draft, noteKeys } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';
import { autosaveDraft } from '@/features/save-draft';

import type { SaveState } from './types';

const SAVE_DELAY = 1000;

export function useAutosave(draft: Draft) {
  const client = useQueryClient();
  const [save, setSave] = useState<SaveState>('idle');
  const draftRef = useRef(draft);
  const [userSeq] = useState(readUserSeq);
  const pending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useLayoutEffect(() => {
    draftRef.current = draft;
  });

  const flushSave = useCallback(() => {
    if (!pending.current) return;
    clearTimeout(timer.current);
    pending.current = false;
    if (userSeq !== readUserSeq()) return;
    void autosaveDraft(draftRef.current).then((state) => {
      setSave(state);
      if (state === 'saved')
        void client.invalidateQueries({ queryKey: noteKeys.drafts(String(userSeq)) });
    });
  }, [client, userSeq]);

  const markSaving = useCallback(() => {
    setSave('saving');
    clearTimeout(timer.current);
    pending.current = true;
    timer.current = setTimeout(flushSave, SAVE_DELAY);
  }, [flushSave]);

  const cancelSave = useCallback(() => {
    clearTimeout(timer.current);
    pending.current = false;
  }, []);

  const resetSave = useCallback(() => setSave('idle'), []);

  useEffect(() => {
    window.addEventListener('pagehide', flushSave);
    return () => {
      window.removeEventListener('pagehide', flushSave);
      flushSave();
    };
  }, [flushSave]);

  return { save, markSaving, flushSave, cancelSave, resetSave };
}

export type Autosave = ReturnType<typeof useAutosave>;
