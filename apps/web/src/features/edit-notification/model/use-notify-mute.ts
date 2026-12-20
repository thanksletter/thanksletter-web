import { useState } from 'react';

import { readNotifyMuted, saveNotifyMuted } from '@/entities/user';

export function useNotifyMute() {
  const [muted, setMuted] = useState(readNotifyMuted);
  return {
    muted,
    toggle: () => {
      const next = !muted;
      saveNotifyMuted(next);
      setMuted(next);
      return next;
    },
  };
}
