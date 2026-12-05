import { useState } from 'react';

import { readStatus, readUser, saveStatus, saveUser } from '@/entities/user';

export function useProfile() {
  const [name, setName] = useState(() => readUser().name);
  const [status, setStatus] = useState(readStatus);
  return {
    name,
    status,
    saveName: (value: string) => {
      const next = value.trim();
      if (!next) return false;
      saveUser(next);
      setName(next);
      return true;
    },
    saveStatus: (value: string) => {
      const next = value.trim();
      saveStatus(next);
      setStatus(next);
      return true;
    },
  };
}
