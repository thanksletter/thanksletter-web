import { type FriendAddTarget, friendStatus, sendRequest } from '@/entities/friend';

export const sentMessage = (name: string) => `${name} 님에게 친구 요청을 보냈어요.`;

export function requestFriend(person: FriendAddTarget) {
  if (!person.uid || friendStatus(person.uid) !== 'member') return '';
  sendRequest({ name: person.name, uid: person.uid, tone: person.tone });
  return sentMessage(person.name);
}
