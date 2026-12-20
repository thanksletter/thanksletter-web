import {
  clearUnsentMemos,
  isMemoSavedHere,
  isMemoUnsent,
  readBrowserMemo,
  readFriends,
  saveMemo,
  saveServerMemo,
  updateFriendMemo,
} from '@/entities/friend';
import {
  hasServerFields,
  readBrowserStatus,
  readServerStatus,
  readUserSeq,
  saveServerStatus,
  saveStatus,
  STATUS_LOCK,
  updateStatusMessage,
  type UserProfile,
} from '@/entities/user';
import { withSaveLock } from '@/shared/lib/save-lock';

const memoLockKey = (userSeq: number, id: string) => `memo:${userSeq}:${id}`;

const attempt = (task: () => Promise<unknown>) =>
  task().then(
    () => true,
    () => false,
  );

export async function moveStatus({
  userSeq,
  statusMessage,
}: Pick<UserProfile, 'userSeq' | 'statusMessage'>) {
  if (readUserSeq() !== userSeq || statusMessage === undefined) return null;
  saveServerStatus(statusMessage);
  const saved = readBrowserStatus();
  if (!saved) return null;
  if (statusMessage !== null) {
    saveStatus('');
    return null;
  }
  let moved: string | null = null;
  await attempt(() =>
    withSaveLock(STATUS_LOCK, async () => {
      if (readServerStatus() !== null) return;
      await updateStatusMessage(saved);
      if (readUserSeq() !== userSeq) return;
      saveStatus('');
      saveServerStatus(saved);
      moved = saved;
    }),
  );
  return moved;
}

export async function moveMemos(userSeq: number) {
  if (readUserSeq() !== userSeq) return;
  if (!hasServerFields()) {
    clearUnsentMemos();
    return;
  }
  for (const { id, memo } of readFriends().friends) {
    const saved = readBrowserMemo(id);
    const unsent = isMemoUnsent(id);
    if (memo === undefined || (!saved && !unsent)) continue;
    if ((memo !== null && !unsent) || (memo === null && !saved)) {
      saveMemo(id, '');
      continue;
    }
    await attempt(() =>
      withSaveLock(memoLockKey(userSeq, id), async () => {
        if (isMemoSavedHere(id)) return;
        await updateFriendMemo(id, saved);
        if (readUserSeq() === userSeq) saveServerMemo(id, saved);
      }),
    );
    if (readUserSeq() !== userSeq) return;
  }
}
