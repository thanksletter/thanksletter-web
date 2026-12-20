import { readFriends, saveFriends, sendFriendRequest } from '@/entities/friend';

import { sentMessage } from './request-friend';

type MemberTarget = { uid: string; name: string; tone: number };

export async function requestMember({ uid, name, tone }: MemberTarget) {
  const result = await sendFriendRequest(uid);
  const state = readFriends();
  if (result === 'FRIEND') {
    saveFriends({
      ...state,
      friends: [
        ...state.friends.filter((friend) => friend.uid !== uid),
        { id: uid, name, uid, tone, sub: '' },
      ],
      requests: state.requests.filter((request) => request.uid !== uid),
    });
    return `${name} 님과 친구가 되었어요.`;
  }
  saveFriends({
    ...state,
    sent: [{ uid, name, tone, date: '오늘' }, ...state.sent.filter((item) => item.uid !== uid)],
  });
  return sentMessage(name);
}
