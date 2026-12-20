import { findPerson, friendStatusText, readFriends, toneOf } from '@/entities/friend';
import type { RollingNote } from '@/entities/rolling-paper';
import { readStatus } from '@/entities/user';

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

const UNKNOWN_TONE = 8;

export function authorFriend(note: RollingNote | null, owner: string) {
  if (!note || note.mine || note.authorUserSeq === null) return null;
  const uid = String(note.authorUserSeq);
  const friend = readFriends().friends.find((item) => item.uid === uid);
  return friend && friend.id !== owner ? friend : null;
}

export type ProfileView = {
  uid: string | null;
  name: string;
  title: string;
  tone: number;
  status: string;
  action: { label: string; mode: 'write' | 'request' | 'none'; disabled: boolean } | null;
};

export function profileView({ author, authorUserSeq, mine }: RollingNote): ProfileView {
  const uid = authorUserSeq === null ? null : String(authorUserSeq);
  const base = {
    uid,
    name: author,
    title: mine ? `${author} (나)` : author,
    tone: authorUserSeq === null ? UNKNOWN_TONE : toneOf(authorUserSeq),
  };
  if (mine) return { ...base, status: readStatus() || '내 포스트잇이에요', action: null };
  if (uid === null) return { ...base, status: 'Thanks Letter 사용자', action: null };
  const { friends, sent } = readFriends();
  const friend = friends.find((item) => item.uid === uid);
  if (friend) {
    return {
      ...base,
      tone: friend.tone,
      status: friendStatusText(friend) || '친구',
      action: { label: '편지 쓰기', mode: 'write', disabled: false },
    };
  }
  if (sent.some((item) => item.uid === uid)) {
    return {
      ...base,
      status: '친구 요청을 보냈어요',
      action: { label: '요청함', mode: 'none', disabled: true },
    };
  }
  return {
    ...base,
    status: 'Thanks Letter 사용자',
    action: { label: '친구 요청', mode: 'request', disabled: false },
  };
}
