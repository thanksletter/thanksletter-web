import type { Friend, FriendRequest, SentRequest } from './friend';

export type FriendSummaryResponse = {
  friendSeq: number;
  userSeq: number;
  nickname: string;
  profileImageUrl?: string | null;
  statusMessage?: string | null;
  memo?: string | null;
};

export type FriendRequestSummaryResponse = {
  friendRequestSeq: number;
  userSeq: number;
  nickname: string;
  profileImageUrl?: string | null;
};

export type FriendInvitationResponse = { token: string; shortUrl: string };

export type FriendInviterResponse = {
  inviterUserSeq: number;
  nickname: string;
  own: boolean;
  friend: boolean;
};

export type FriendRequestResult = 'REQUESTED' | 'FRIEND';

const TONES = 6;

export const toneOf = (userSeq: number) => (userSeq % TONES) + 1;

export const toFriend = ({
  userSeq,
  nickname,
  profileImageUrl,
  statusMessage,
  memo,
}: FriendSummaryResponse): Friend => ({
  id: String(userSeq),
  name: nickname,
  uid: String(userSeq),
  tone: toneOf(userSeq),
  photo: profileImageUrl ?? undefined,
  sub: '',
  status: statusMessage ?? undefined,
  memo,
});

export const toRequest = ({
  friendRequestSeq,
  userSeq,
  nickname,
  profileImageUrl,
}: FriendRequestSummaryResponse): FriendRequest => ({
  id: String(friendRequestSeq),
  name: nickname,
  tone: toneOf(userSeq),
  photo: profileImageUrl ?? undefined,
  reason: '친구 요청',
  date: '대기 중',
  uid: String(userSeq),
  letters: { received: 0, sent: 0 },
  mutual: [],
  joined: '',
});

export const toSent = ({ userSeq, nickname }: FriendRequestSummaryResponse): SentRequest => ({
  uid: String(userSeq),
  name: nickname,
  tone: toneOf(userSeq),
  date: '대기 중',
});
