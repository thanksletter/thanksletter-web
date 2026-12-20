import {
  type Friend,
  readBrowserMemo,
  readMemo,
  saveMemo,
  saveServerMemo,
  updateFriendMemo,
} from '@/entities/friend';
import { readUserSeq } from '@/entities/user';

export async function saveFriendMemo({ id, memo }: Friend, text: string) {
  if (memo === undefined) {
    saveMemo(id, text);
    return;
  }
  const userSeq = readUserSeq();
  const previous = { memo: readMemo(id), browser: readBrowserMemo(id) };
  saveServerMemo(id, text);
  try {
    await updateFriendMemo(id, text);
  } catch (error) {
    if (readUserSeq() === userSeq && readMemo(id) === text) {
      saveServerMemo(id, previous.browser ? '' : previous.memo);
      saveMemo(id, previous.browser);
    }
    throw error;
  }
}
