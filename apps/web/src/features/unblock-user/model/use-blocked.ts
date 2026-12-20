import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useState } from 'react';

import {
  block,
  type BlockedPerson,
  blockUser,
  readBlocked,
  rememberFriend,
  syncBlocked,
  unblock,
  unblockUser,
} from '@/entities/friend';
import { noteKeys } from '@/entities/letter';
import { readUserId, readUserSeq } from '@/entities/user';

export function useBlocked() {
  const toast = useToast();
  const client = useQueryClient();
  const [items, setItems] = useState<BlockedPerson[]>(readBlocked);

  useEffect(() => {
    syncBlocked().then(setItems, () => undefined);
  }, []);

  const send = async (call: () => Promise<void>) => {
    try {
      await call();
      void client.invalidateQueries({ queryKey: noteKeys.user(readUserId()) });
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
    const userSeq = readUserSeq();
    if (userSeq !== undefined) rememberFriend(userSeq, person.uid ?? person.id);
    setItems(unblock(person.id));
    toast.show(`${person.name} 님의 차단을 해제했어요.`, '되돌리기', () => void restore(person));
  };

  return { items, release: (person: BlockedPerson) => void release(person) };
}
