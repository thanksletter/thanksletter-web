import {
  isMemoSavedHere,
  readBrowserMemo,
  readFriends,
  saveMemo,
  saveServerMemo,
  updateFriendMemo,
} from '@/entities/friend';
import {
  hasServerFields,
  markServerFields,
  readBrowserStatus,
  readServerStatus,
  readUserSeq,
  saveServerStatus,
  saveStatus,
  updateStatusMessage,
  type UserProfile,
} from '@/entities/user';

export async function moveStatus({
  userSeq,
  statusMessage,
}: Pick<UserProfile, 'userSeq' | 'statusMessage'>) {
  if (readUserSeq() !== userSeq) return null;
  markServerFields(statusMessage !== undefined);
  if (statusMessage === undefined) return null;
  saveServerStatus(statusMessage ?? '');
  const saved = readBrowserStatus();
  if (!saved) return null;
  if (statusMessage !== null) {
    saveStatus('');
    return null;
  }
  try {
    await updateStatusMessage(saved);
  } catch {
    return null;
  }
  if (readUserSeq() !== userSeq) return null;
  saveStatus('');
  if (readServerStatus() !== '') return null;
  saveServerStatus(saved);
  return saved;
}

export async function moveMemos(userSeq: number) {
  if (readUserSeq() !== userSeq || !hasServerFields()) return;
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
    if (!moved) continue;
    if (isMemoSavedHere(id)) saveMemo(id, '');
    else saveServerMemo(id, saved);
  }
}
