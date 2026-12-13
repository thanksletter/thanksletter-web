'use client';

import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { emptyTrash, purgeLetter } from '@/entities/letter';

import { PURGE_TEXT, type PurgeKind, type PurgePending } from './purge-text';

export function usePurge(count: number, onPurged: () => void) {
  const toast = useToast();
  const [pending, setPending] = useState<PurgePending | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const openPurge = (kind: PurgeKind, code = '') => {
    setPending({ kind, code });
    setDialogOpen(true);
  };

  const confirmPurge = () => {
    if (pending?.kind === 'all') emptyTrash();
    else if (pending) purgeLetter(pending.code);
    setDialogOpen(false);
    toast.show(pending?.kind === 'all' ? '휴지통을 비웠어요.' : '편지를 영구 삭제했어요.');
    onPurged();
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
      onConfirm: confirmPurge,
    },
  };
}
