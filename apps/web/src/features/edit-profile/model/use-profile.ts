import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { readUser, saveUser, updateNickname } from '@/entities/user';
import { watchSession } from '@/shared/lib/session-user';

export function useProfile() {
  const [name, setName] = useState(() => readUser().name);
  const toast = useToast();
  return {
    name,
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
  };
}
