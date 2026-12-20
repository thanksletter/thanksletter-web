import {
  type Friend,
  readMemo,
  saveMemo,
  saveServerMemo,
  updateFriendMemo,
} from '@/entities/friend';
import { hasServerFields, readUserSeq } from '@/entities/user';

type PendingMemo = { latest: number; confirmed: string };

const pending = new Map<string, PendingMemo>();

export async function saveFriendMemo({ id }: Friend, text: string) {
  if (!hasServerFields()) {
    saveMemo(id, text);
    return;
  }
  const userSeq = readUserSeq();
  const key = `${userSeq}:${id}`;
  const entry = pending.get(key) ?? { latest: 0, confirmed: readMemo(id) };
  const request = ++entry.latest;
  pending.set(key, entry);
  saveServerMemo(id, text);
  try {
    await updateFriendMemo(id, text);
    entry.confirmed = text;
  } catch (error) {
    const latest = entry.latest === request && readUserSeq() === userSeq;
    if (latest) saveServerMemo(id, entry.confirmed);
    throw error;
  } finally {
    if (entry.latest === request) pending.delete(key);
  }
}
