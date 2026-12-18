import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useState } from 'react';

import {
  block,
  type BlockedPerson,
  blockUser,
  readBlocked,
  syncBlocked,
  unblock,
  unblockUser,
} from '@/entities/friend';

export function useBlocked() {
  const toast = useToast();
  const [items, setItems] = useState<BlockedPerson[]>(readBlocked);

  useEffect(() => {
    syncBlocked().then(setItems, () => undefined);
  }, []);

  const send = async (call: () => Promise<void>) => {
    try {
      await call();
      return true;
    } catch (error) {
      toast.show(readErrorMessage(error));
      return false;
    }
  };

  const restore = async (person: BlockedPerson) => {
    if (!(await send(() => blockUser(person.uid ?? person.id)))) return;
    setItems(block(person));
  };

  const release = async (person: BlockedPerson) => {
    if (!(await send(() => unblockUser(person.uid ?? person.id)))) return;
    setItems(unblock(person.id));
    toast.show(`${person.name} 님의 차단을 해제했어요.`, '되돌리기', () => void restore(person));
  };

  return { items, release: (person: BlockedPerson) => void release(person) };
}
