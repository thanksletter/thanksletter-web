export type Friend = {
  id: string;
  name: string;
  uid: string;
  tone: number;
  photo?: string;
  sub: string;
  status?: string;
  memo?: string | null;
};

export type FriendRequest = {
  id: string;
  name: string;
  tone: number;
  photo?: string;
  reason: string;
  date: string;
  uid: string;
  letters: { received: number; sent: number };
  mutual: string[];
  joined: string;
};

export type SentRequest = { uid: string; name: string; tone?: number; date: string };

export type FriendsState = {
  friends: Friend[];
  sent: SentRequest[];
  invite: string;
  requests: FriendRequest[];
};

export type FriendStatus = 'friend' | 'requested' | 'member' | '';

export type Member = { uid: string; name: string; tone: number };

export type RequestTarget = { uid: string; name: string; tone?: number };

export type RequestCheck =
  | { result: 'self' }
  | { result: 'missing' }
  | { result: 'friend' | 'requested' | 'member'; person: Member };

export const STATUS_TEXT: Record<Exclude<FriendStatus, ''>, string> = {
  friend: '친구',
  requested: '요청함',
  member: 'Thanks Letter 사용 중',
};
