import type { QueryClient } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';

const FINAL_STATUSES = [404, 405];

const attempts = new Set<string>();

export const forgetBefriendAttempts = () => attempts.clear();

export async function befriendPaperOwner(queryClient: QueryClient, shareToken: string) {
  const userSeq = readUserSeq();
  if (userSeq === undefined) return null;
  const attempt = `${userSeq}:${shareToken}`;
  if (attempts.has(attempt)) return null;
  attempts.add(attempt);
  try {
    const result = await befriendSharedPaperOwner(shareToken);
    if (!result.friendAdded) return null;
    await syncFriends(userSeq).catch(() => undefined);
    void queryClient.invalidateQueries({ queryKey: friendKeys.noteRecipients(userSeq) });
    return `${result.ownerNickname} 님과 친구가 맺어졌어요.`;
  } catch (error) {
    if (!FINAL_STATUSES.includes(readErrorStatus(error) ?? 0)) attempts.delete(attempt);
    return null;
  }
}
