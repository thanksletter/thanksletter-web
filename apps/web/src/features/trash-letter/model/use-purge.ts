'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { deleteTrashNotes, emptyTrashNotes, noteBoxKey, noteSeqOf } from '@/entities/letter';
import { readUserId } from '@/entities/user';

import { PURGE_TEXT, type PurgeKind, type PurgePending } from './purge-text';

export function usePurge(count: number) {
  const toast = useToast();
  const client = useQueryClient();
  const [pending, setPending] = useState<PurgePending | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const openPurge = (kind: PurgeKind, code = '') => {
    setPending({ kind, code });
    setDialogOpen(true);
  };

  const confirmPurge = async () => {
    const target = pending;
    setDialogOpen(false);
    if (!target) return;
    try {
      if (target.kind === 'all') await emptyTrashNotes();
      else await deleteTrashNotes([noteSeqOf(target.code)]);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    await client.invalidateQueries({ queryKey: noteBoxKey(readUserId(), 'trash') });
    toast.show(target.kind === 'all' ? '휴지통을 비웠어요.' : '편지를 영구 삭제했어요.');
  };

  const [title, body, action] = PURGE_TEXT[pending?.kind ?? 'one'];

  return {
    openPurge,
    purge: {
      open: dialogOpen,
      title,
      body: body.replace('{count}', String(count)),
      action,
      onClose: () => setDialogOpen(false),
      onConfirm: () => void confirmPurge(),
    },
  };
}
