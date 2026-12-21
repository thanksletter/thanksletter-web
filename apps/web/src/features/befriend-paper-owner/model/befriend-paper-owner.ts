import type { QueryClient } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';
import { watchSession } from '@/shared/lib/session-user';

const NOT_FOUND = 404;

const requesting = new Set<string>();

export type BefriendResult =
  { kind: 'added'; message: string } | { kind: 'unavailable' } | { kind: 'none' };

const NONE: BefriendResult = { kind: 'none' };

export const forgetBefriendAttempts = () => requesting.clear();

export async function befriendPaperOwner(
  queryClient: QueryClient,
  shareToken: string,
): Promise<BefriendResult> {
  const userSeq = readUserSeq();
  if (userSeq === undefined) return NONE;
  const attempt = `${userSeq}:${shareToken}`;
  if (requesting.has(attempt)) return NONE;
  requesting.add(attempt);
  const isSameSession = watchSession();
  try {
    const result = await befriendSharedPaperOwner(shareToken);
    if (!result.friendAdded || !isSameSession()) return NONE;
    await syncFriends(userSeq).catch(() => undefined);
    void queryClient.invalidateQueries({ queryKey: friendKeys.noteRecipients(userSeq) });
    return { kind: 'added', message: `${result.ownerNickname} 님과 친구가 되었어요.` };
  } catch (error) {
    if (readErrorStatus(error) === NOT_FOUND && isSameSession()) return { kind: 'unavailable' };
    return NONE;
  } finally {
    requesting.delete(attempt);
  }
}
