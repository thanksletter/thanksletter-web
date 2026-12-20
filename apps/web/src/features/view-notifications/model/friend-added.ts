import { newFriendsMessage, syncFriends } from '@/entities/friend';
import type { Notification } from '@/entities/notification';

export async function friendAddedMessage(notification: Notification, userSeq: number | undefined) {
  if (notification.type !== 'FRIEND_ADDED' || userSeq === undefined) return null;
  return newFriendsMessage(await syncFriends(userSeq));
}
