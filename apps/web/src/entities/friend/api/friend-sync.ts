import { watchSession } from '@/shared/lib/session-user';

import type { Friend } from '../model/friend';
import { toFriend, toRequest, toSent } from '../model/server-friend';
import { readFriends, saveFriends } from './demo-friends';
import { fetchFriends, fetchReceivedRequests, fetchSentRequests } from './friend-api';
import { takeNewFriends } from './known-friends';
import { friendChange, requestChange, trackChanges } from './pending-changes';

export async function syncFriends(userSeq?: number): Promise<Friend[]> {
  const isSameSession = watchSession();
  const { hidden, stop } = trackChanges();
  const [friends, received, sent] = await Promise.all([
    fetchFriends(),
    fetchReceivedRequests(),
    fetchSentRequests(),
  ]).finally(stop);
  if (!isSameSession()) return [];
  const state = readFriends();
  const next = friends.map(toFriend).filter((friend) => !hidden.has(friendChange(friend.id)));
  const joined = userSeq === undefined ? [] : takeNewFriends(userSeq, next, state.friends ?? []);
  saveFriends({
    ...state,
    friends: next,
    requests: received.map(toRequest).filter((request) => !hidden.has(requestChange(request.id))),
    sent: sent.map(toSent),
  });
  return joined;
}
