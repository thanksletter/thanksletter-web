import {
  type Friend,
  readMemo,
  restoreMemo,
  saveMemo,
  saveServerMemo,
  showMemo,
  snapshotMemo,
  updateFriendMemo,
} from '@/entities/friend';
import { hasServerFields, readUserSeq } from '@/entities/user';
import { withSaveLock } from '@/shared/lib/save-lock';

export const memoLockKey = (id: string) => `memo:${readUserSeq()}:${id}`;

export async function saveFriendMemo({ id }: Friend, text: string) {
  if (!hasServerFields()) {
    saveMemo(id, text);
    return;
  }
  await withSaveLock(memoLockKey(id), async () => {
    const userSeq = readUserSeq();
    const before = snapshotMemo(id);
    showMemo(id, text);
    try {
      await updateFriendMemo(id, text);
    } catch (error) {
      if (readUserSeq() === userSeq && readMemo(id) === text) restoreMemo(id, before);
      throw error;
    }
    if (readUserSeq() === userSeq) saveServerMemo(id, text);
  });
}
