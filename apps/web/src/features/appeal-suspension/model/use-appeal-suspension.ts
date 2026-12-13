import { useState } from 'react';

import { demoSuspension, readSuspension, saveAppeal } from '@/entities/user';

import { APPEAL_MIN_LENGTH } from './appeal';

export function useAppealSuspension() {
  const [suspension] = useState(() => readSuspension() ?? demoSuspension());
  const [appeal, setAppeal] = useState(suspension.appeal);
  return {
    suspension,
    appeal,
    submitAppeal: (text: string) => {
      const reason = text.trim();
      if (reason.length < APPEAL_MIN_LENGTH) return false;
      const saved = saveAppeal(reason);
      setAppeal(saved?.appeal ?? { text: reason, submittedAt: Date.now() });
      return true;
    },
  };
}
