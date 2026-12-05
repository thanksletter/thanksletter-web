import {
  type FriendStatus,
  type Member,
  type RequestCheck,
  type RequestTarget,
} from '../model/friend';
import { readFriends, saveFriends } from './demo-friends';

const MEMBERS_BY_ID: Record<string, Omit<Member, 'uid'>> = {
  thank_10001: { name: '엄마', tone: 6 },
  thank_10002: { name: '하린', tone: 4 },
  'jimin.k': { name: '지민', tone: 2 },
  'hajun.p': { name: '하준', tone: 4 },
};

export function friendStatus(uid?: string | null, state = readFriends()): FriendStatus {
  if (!uid) return '';
  if (state.friends.some((friend) => friend.uid === uid)) return 'friend';
  if (state.sent.some((item) => item.uid === uid)) return 'requested';
  if (MEMBERS_BY_ID[uid]) return 'member';
  return '';
}

export function sendRequest(person: RequestTarget) {
  const state = readFriends();
  if (friendStatus(person.uid, state) !== 'member') return;
  state.sent.unshift({ uid: person.uid, name: person.name, tone: person.tone, date: '오늘' });
  saveFriends(state);
}

export const findMemberById = (uid: string): Member | null => {
  const member = MEMBERS_BY_ID[uid];
  return member ? { ...member, uid } : null;
};

export function checkRequestById(id: string, myId: string): RequestCheck {
  if (id === myId) return { result: 'self' };
  const person = findMemberById(id);
  if (!person) return { result: 'missing' };
  const status = friendStatus(person.uid);
  if (status === 'friend' || status === 'requested') return { result: status, person };
  return { result: 'member', person };
}

export function cancelRequest(uid: string) {
  const state = readFriends();
  state.sent = state.sent.filter((item) => item.uid !== uid);
  saveFriends(state);
}
