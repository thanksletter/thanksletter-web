import { readUserSeq } from '@/shared/lib/session-user';

import type { Friend } from '../model/friend';
import { toFriend, toRequest, toSent } from '../model/server-friend';
import { readFriends, saveFriends } from './demo-friends';
import {
  fetchFriends,
  fetchReceivedRequests,
  fetchSentRequests,
  issueFriendInvitation,
} from './friend-api';
import { takeNewFriends } from './known-friends';

export async function syncFriends(userSeq?: number): Promise<Friend[]> {
  const startedBy = readUserSeq();
  const [friends, received, sent, invitation] = await Promise.all([
    fetchFriends(),
    fetchReceivedRequests(),
    fetchSentRequests(),
    issueFriendInvitation(),
  ]);
  if (readUserSeq() !== startedBy) return [];
  const state = readFriends();
  const next = friends.map(toFriend);
  const joined = userSeq === undefined ? [] : takeNewFriends(userSeq, next, state.friends ?? []);
  saveFriends({
    ...state,
    friends: next,
    requests: received.map(toRequest),
    sent: sent.map(toSent),
    invite: invitation.token,
  });
  return joined;
}
