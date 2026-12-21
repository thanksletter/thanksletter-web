import type { QueryClient } from '@tanstack/react-query';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';
import { watchSession } from '@/shared/lib/session-user';

const requesting = new Set<string>();

export const forgetBefriendAttempts = () => requesting.clear();

export async function befriendPaperOwner(queryClient: QueryClient, shareToken: string) {
  const userSeq = readUserSeq();
  if (userSeq === undefined) return null;
  const attempt = `${userSeq}:${shareToken}`;
  if (requesting.has(attempt)) return null;
  requesting.add(attempt);
  const isSameSession = watchSession();
  try {
    const result = await befriendSharedPaperOwner(shareToken);
    if (!result.friendAdded || !isSameSession()) return null;
    await syncFriends(userSeq).catch(() => undefined);
    void queryClient.invalidateQueries({ queryKey: friendKeys.noteRecipients(userSeq) });
    return `${result.ownerNickname} 님과 친구가 맺어졌어요.`;
  } catch {
    return null;
  } finally {
    requesting.delete(attempt);
  }
}
