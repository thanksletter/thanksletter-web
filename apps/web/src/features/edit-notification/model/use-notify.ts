import { useState } from 'react';

import { type NotifyKey, type NotifySettings, readNotify, saveNotify } from '@/entities/user';

export function useNotify() {
  const [notify, setNotify] = useState<NotifySettings>(readNotify);
  return {
    notify,
    toggle: (key: NotifyKey, enabled: boolean) => {
      saveNotify(key, enabled);
      setNotify((current) => ({ ...current, [key]: enabled }));
    },
  };
}
