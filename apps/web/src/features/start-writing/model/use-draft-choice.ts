import { useEffect, useState } from 'react';

import { clearDraftRequest, handOffDraft, readDraft, readDraftRequest } from '@/entities/letter';

export function useDraftChoice() {
  const [request, setRequest] = useState(readDraftRequest);
  const [recipientName] = useState(() => readDraft()?.recipient?.name);

  useEffect(clearDraftRequest, []);

  const resume = () => setRequest(null);

  const startNew = () => {
    if (request) handOffDraft(request);
    setRequest(null);
  };

  return { open: request !== null, recipientName, resume, startNew };
}

export type DraftChoice = ReturnType<typeof useDraftChoice>;
