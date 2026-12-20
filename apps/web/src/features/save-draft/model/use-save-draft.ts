'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { type Draft, noteKeys, saveNoteDraft } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';

import { errorTextOf } from './error-text';

export type SavingDraft = Pick<Draft, 'recipient' | 'body' | 'sign' | 'photos' | 'photoFileIds'> & {
  draftId: string;
};

export function useSaveDraft() {
  const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);

  const save = async (draft: SavingDraft) => {
    if (busy.current) return false;
    busy.current = true;
    setSaving(true);
    setError('');
    const userSeq = readUserSeq();
    try {
      await saveNoteDraft(draft);
      void client.invalidateQueries({ queryKey: noteKeys.drafts(String(userSeq)) });
      return true;
    } catch (failure) {
      setError(errorTextOf(failure));
      return false;
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return { saving, error, save, resetError: () => setError('') };
}
