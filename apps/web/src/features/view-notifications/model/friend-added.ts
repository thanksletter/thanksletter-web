import { newFriendsMessage, syncFriends } from '@/entities/friend';
import type { Notification, NotificationType } from '@/entities/notification';

const FRIEND_NOTIFICATIONS: NotificationType[] = ['FRIEND_REQUEST_RECEIVED', 'FRIEND_ADDED'];

export async function friendAddedMessage(notification: Notification, userSeq: number | undefined) {
  if (!FRIEND_NOTIFICATIONS.includes(notification.type) || userSeq === undefined) return null;
  return newFriendsMessage(await syncFriends(userSeq));
}
