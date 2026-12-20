'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { clearNoteDraft, noteKeys } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';

import { DELETE_DRAFT_TEXT } from './delete-draft-text';

export function useDeleteDraft() {
  const toast = useToast();
  const client = useQueryClient();
  const [draftId, setDraftId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    if (!draftId || busy) return;
    setBusy(true);
    try {
      await clearNoteDraft(draftId);
      await client.invalidateQueries({ queryKey: noteKeys.drafts(String(readUserSeq())) });
      toast.show(DELETE_DRAFT_TEXT.done);
    } catch (error) {
      toast.show(readErrorMessage(error));
    } finally {
      setBusy(false);
      setDraftId(null);
    }
  };

  return {
    openDelete: setDraftId,
    dialog: {
      open: draftId !== null,
      busy,
      onClose: () => {
        if (!busy) setDraftId(null);
      },
      onConfirm: () => void confirmDelete(),
    },
  };
}
