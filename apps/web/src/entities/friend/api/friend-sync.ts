import { watchSession } from '@/shared/lib/session-user';

import type { Friend } from '../model/friend';
import { toFriend, toRequest, toSent } from '../model/server-friend';
import { readFriends, saveFriends } from './demo-friends';
import { fetchFriends, fetchReceivedRequests, fetchSentRequests } from './friend-api';
import { takeNewFriends } from './known-friends';
import { friendChange, requestChange, settleMissing, trackChanges } from './pending-changes';

export async function syncFriends(userSeq?: number): Promise<Friend[]> {
  const isSameSession = watchSession();
  const startedAt = Date.now();
  const readHidden = trackChanges();
  const [friends, received, sent] = await Promise.all([
    fetchFriends(),
    fetchReceivedRequests(),
    fetchSentRequests(),
  ]);
  if (!isSameSession()) return [];
  settleMissing(
    new Set([
      ...friends.map((friend) => friendChange(String(friend.userSeq))),
      ...received.map((request) => requestChange(String(request.friendRequestSeq))),
    ]),
    startedAt,
  );
  const hidden = readHidden;
  const state = readFriends();
  const next = friends.map(toFriend).filter((friend) => !hidden(friendChange(friend.id)));
  const joined =
    userSeq === undefined ? [] : takeNewFriends(userSeq, next, state.friends ?? [], startedAt);
  saveFriends({
    ...state,
    friends: next,
    requests: received.map(toRequest).filter((request) => !hidden(requestChange(request.id))),
    sent: sent.map(toSent),
  });
  return joined;
}
