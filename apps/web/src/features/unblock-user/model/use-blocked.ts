import { useToast } from '@thanksletter/ui/toast';
import { useState } from 'react';

import { block, type BlockedPerson, readBlocked, unblock } from '@/entities/friend';

export function useBlocked() {
  const toast = useToast();
  const [items, setItems] = useState<BlockedPerson[]>(readBlocked);

  const release = (person: BlockedPerson) => {
    const before = readBlocked();
    setItems(unblock(person.id));
    toast.show(`${person.name} 님의 차단을 해제했어요.`, '되돌리기', () => {
      [...before].reverse().forEach(block);
      setItems(readBlocked());
    });
  };

  return { items, release };
}
