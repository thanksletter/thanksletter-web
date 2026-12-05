import { findPerson, friendStatusText, readFriends } from '@/entities/friend';
import { readStatus } from '@/entities/user';

import { AUTHOR_TONES } from './constants';

export type Person = { id: string; name: string; tone: number };

export function personOf(id: string, userName: string): Person {
  if (id === 'mine') return { id, name: userName, tone: 4 };
  const friend = findPerson(id);
  return friend
    ? { id, name: friend.name, tone: friend.tone }
    : { id, name: '알 수 없음', tone: 8 };
}

export function statusOf(id: string) {
  if (id === 'mine') return readStatus();
  return friendStatusText(findPerson(id));
}

export const displayName = (person: Person) =>
  person.id === 'mine' ? `${person.name} (나)` : person.name;

export function authorFriend(name: string | undefined, owner: string) {
  const friend = readFriends().friends.find((item) => item.name === name);
  return friend && friend.id !== owner ? friend : null;
}

export type ProfileView = {
  name: string;
  title: string;
  tone: number;
  status: string;
  action: { label: string; mode: 'write' | 'request' | 'none'; disabled: boolean } | null;
  friend: { uid: string; tone: number } | null;
};

export function profileView(name: string, userName: string): ProfileView {
  const friends = readFriends();
  const friend = friends.friends.find((item) => item.name === name) ?? null;
  const requested = friends.sent.some((item) => item.name === name);
  const self = name === userName;
  const base = {
    name,
    title: self ? `${name} (나)` : name,
    tone: AUTHOR_TONES.get(name) ?? 8,
    friend: friend ? { uid: friend.uid, tone: friend.tone } : null,
  };
  if (friend) {
    return {
      ...base,
      status: friendStatusText(friend) || '친구',
      action: self ? null : { label: '편지 쓰기', mode: 'write', disabled: false },
    };
  }
  if (requested) {
    return {
      ...base,
      status: '친구 요청을 보냈어요',
      action: self ? null : { label: '요청함', mode: 'none', disabled: true },
    };
  }
  return {
    ...base,
    status: self ? readStatus() || '내 포스트잇이에요' : 'Thanks Letter 사용자',
    action: self ? null : { label: '친구 요청', mode: 'request', disabled: false },
  };
}
