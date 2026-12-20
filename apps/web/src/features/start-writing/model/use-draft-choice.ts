'use client';

import { useEffect, useState } from 'react';

import {
  clearDraft,
  clearDraftRequest,
  handOffDraft,
  readDraft,
  readDraftRequest,
} from '@/entities/letter';

export function useDraftChoice() {
  const [request, setRequest] = useState(readDraftRequest);
  const [writing, setWriting] = useState(readDraft);

  useEffect(clearDraftRequest, []);

  const resume = () => setRequest(null);

  const startNew = () => {
    const latest = readDraft();
    if (latest && JSON.stringify(latest) !== JSON.stringify(writing)) {
      setWriting(latest);
      return;
    }
    if (request && !handOffDraft(request)) {
      clearDraft();
      handOffDraft(request);
    }
    setRequest(null);
  };

  return { open: request !== null, recipientName: writing?.recipient?.name, resume, startNew };
}

export type DraftChoice = ReturnType<typeof useDraftChoice>;
