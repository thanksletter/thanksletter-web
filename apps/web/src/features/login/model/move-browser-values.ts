import {
  readBrowserMemo,
  readFriends,
  saveMemo,
  saveServerMemo,
  updateFriendMemo,
} from '@/entities/friend';
import {
  readBrowserStatus,
  readUserSeq,
  saveServerStatus,
  updateStatusMessage,
  type UserProfile,
} from '@/entities/user';

export async function moveStatus({
  userSeq,
  statusMessage,
}: Pick<UserProfile, 'userSeq' | 'statusMessage'>) {
  if (statusMessage === undefined || readUserSeq() !== userSeq) return null;
  const saved = readBrowserStatus();
  if (statusMessage !== null || !saved) {
    saveServerStatus(statusMessage ?? '');
    return null;
  }
  try {
    await updateStatusMessage(saved);
  } catch {
    return null;
  }
  if (readUserSeq() !== userSeq) return null;
  saveServerStatus(saved);
  return saved;
}

export async function moveMemos() {
  const userSeq = readUserSeq();
  for (const { id, memo } of readFriends().friends) {
    const saved = readBrowserMemo(id);
    if (memo === undefined || !saved) continue;
    if (memo !== null) {
      saveMemo(id, '');
      continue;
    }
    const moved = await updateFriendMemo(id, saved).then(
      () => true,
      () => false,
    );
    if (readUserSeq() !== userSeq) return;
    if (moved) saveServerMemo(id, saved);
  }
}
