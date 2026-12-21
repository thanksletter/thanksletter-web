import type { QueryClient } from '@tanstack/react-query';

import {
  dropBrowserMemo,
  isMemoUnsent,
  readBrowserMemo,
  readFriends,
  readMemo,
  saveServerMemo,
  updateFriendMemo,
} from '@/entities/friend';
import {
  myProfileQuery,
  readBrowserStatus,
  readUserSeq,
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
  if (readUserSeq() !== userSeq || !readBrowserStatus()) return null;
  if (statusMessage) {
    saveStatus('');
    return null;
  }
  return withSaveLock(STATUS_LOCK, async () => {
    const saved = readBrowserStatus();
    if (!saved) return null;
    await updateStatusMessage(saved);
    if (readUserSeq() !== userSeq) return null;
    saveStatus('');
    return saved;
  }).catch(() => null);
}

export async function applyMovedStatus(client: QueryClient, statusMessage: string | null) {
  if (statusMessage === null) return;
  const { queryKey } = myProfileQuery();
  await client.cancelQueries({ queryKey });
  client.setQueryData(
    queryKey,
    (saved) => saved && (saved.statusMessage === null ? { ...saved, statusMessage } : saved),
  );
}

export async function moveMemos(userSeq: number) {
  if (readUserSeq() !== userSeq) return;
  for (const { id } of readFriends().friends) {
    if (!readBrowserMemo(id) && !isMemoUnsent(id)) continue;
    await attempt(() =>
      withSaveLock(memoLockKey(userSeq, id), async () => {
        const saved = readBrowserMemo(id);
        const unsent = isMemoUnsent(id);
        if (!saved && !unsent) return;
        if (unsent ? readMemo(id) === saved : readMemo(id)) {
          dropBrowserMemo(id);
          return;
        }
        await updateFriendMemo(id, saved);
        if (readUserSeq() === userSeq) saveServerMemo(id, saved);
      }),
    );
    if (readUserSeq() !== userSeq) return;
  }
}
