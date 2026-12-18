import { toFriend, toRequest, toSent } from '../model/server-friend';
import { readFriends, saveFriends } from './demo-friends';
import { fetchFriends, fetchReceivedRequests, fetchSentRequests } from './friend-api';

export async function syncFriends() {
  const [friends, received, sent] = await Promise.all([
    fetchFriends(),
    fetchReceivedRequests(),
    fetchSentRequests(),
  ]);
  saveFriends({
    ...readFriends(),
    friends: friends.map(toFriend),
    requests: received.map(toRequest),
    sent: sent.map(toSent),
  });
}
