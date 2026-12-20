import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { readStatus, readUser, saveStatus, saveUser, updateNickname } from '@/entities/user';
import { watchSession } from '@/shared/lib/session-user';

export function useProfile() {
  const [name, setName] = useState(() => readUser().name);
  const [status, setStatus] = useState(readStatus);
  const toast = useToast();
  return {
    name,
    status,
    saveName: async (value: string) => {
      const next = value.trim();
      if (!next) return false;
      const isSameSession = watchSession();
      try {
        await updateNickname(next);
      } catch (error) {
        toast.show(readErrorMessage(error));
        return false;
      }
      if (!isSameSession()) return false;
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
