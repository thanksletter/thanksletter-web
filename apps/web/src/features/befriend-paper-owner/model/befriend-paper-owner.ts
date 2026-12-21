import type { QueryClient } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';

import { friendKeys, syncFriends } from '@/entities/friend';
import { befriendSharedPaperOwner, fetchSharePreview } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';
import { watchSession } from '@/shared/lib/session-user';

const NOT_FOUND = 404;
const CONFLICT = 409;
const SERVER_ERROR = 500;
export const RETRY_DELAY = 1000;
export const MAX_ATTEMPTS = 3;

const requesting = new Set<string>();

export type BefriendResult =
  { kind: 'added'; message: string } | { kind: 'unavailable' } | { kind: 'none' };

const NONE: BefriendResult = { kind: 'none' };

export const forgetBefriendAttempts = () => requesting.clear();

const isRetryable = (error: unknown) => {
  const status = readErrorStatus(error);
  if (status === undefined || status === null) return true;
  return status === CONFLICT || status >= SERVER_ERROR;
};

const wait = () => new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));

const requestBefriend = (
  shareToken: string,
  isSameSession: () => boolean,
  attempt = 1,
): ReturnType<typeof befriendSharedPaperOwner> =>
  befriendSharedPaperOwner(shareToken).catch(async (error: unknown) => {
    if (attempt >= MAX_ATTEMPTS || !isRetryable(error)) throw error;
    await wait();
    if (!isSameSession()) throw error;
    return requestBefriend(shareToken, isSameSession, attempt + 1);
  });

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
    const result = await requestBefriend(shareToken, isSameSession);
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

const isGroupLink = (shareToken: string) =>
  fetchSharePreview(shareToken).then(
    (preview) => !preview.member,
    (error: unknown) => readErrorStatus(error) !== NOT_FOUND,
  );

export async function befriendLinkOwner(
  queryClient: QueryClient,
  shareToken: string,
): Promise<BefriendResult> {
  const isSameSession = watchSession();
  if ((await isGroupLink(shareToken)) || !isSameSession()) return NONE;
  return befriendPaperOwner(queryClient, shareToken);
}
