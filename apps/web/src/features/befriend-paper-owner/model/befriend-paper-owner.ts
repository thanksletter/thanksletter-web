import type { QueryClient } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';
import { watchSession } from '@/shared/lib/session-user';

const NOT_FOUND = 404;

const requesting = new Map<string, Promise<BefriendResult>>();

export type BefriendResult =
  { kind: 'added'; message: string } | { kind: 'unavailable' } | { kind: 'none' };

const NONE: BefriendResult = { kind: 'none' };

export const forgetBefriendAttempts = () => requesting.clear();

export function befriendPaperOwner(
  queryClient: QueryClient,
  shareToken: string,
): Promise<BefriendResult> {
  const userSeq = readUserSeq();
  if (userSeq === undefined) return Promise.resolve(NONE);
  const attempt = `${userSeq}:${shareToken}`;
  const running = requesting.get(attempt);
  if (running) return running;
  const request = requestBefriend(queryClient, shareToken, userSeq).finally(() =>
    requesting.delete(attempt),
  );
  requesting.set(attempt, request);
  return request;
}

async function requestBefriend(
  queryClient: QueryClient,
  shareToken: string,
  userSeq: number,
): Promise<BefriendResult> {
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
  }
}
