import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { pageParams, readAllPages } from '@/shared/api/read-all-pages';

import {
  type FriendInvitationResponse,
  type FriendInviterResponse,
  type FriendRequestResult,
  type FriendRequestSummaryResponse,
  type FriendSummaryResponse,
  toFriend,
} from '../model/server-friend';

const FRIENDS = '/api/friends';
const REQUESTS = `${FRIENDS}/requests`;
const LIST_LIMIT = 50;

const readJson = async <T>(request: ReturnType<typeof http.get>) =>
  readData(await request.json<Payload<T>>());

const listAll = <T>(path: string, indexOf: (item: T) => number) =>
  readAllPages(
    (index) => readJson<T[]>(http.get(path, { searchParams: pageParams(LIST_LIMIT, index) })),
    indexOf,
    LIST_LIMIT,
  );

const requestSeq = (request: FriendRequestSummaryResponse) => request.friendRequestSeq;

export const fetchFriends = () =>
  listAll<FriendSummaryResponse>(FRIENDS, (friend) => friend.friendSeq);

export async function fetchNoteRecipients() {
  const friends = (await fetchFriends()).map(toFriend);
  return friends.sort((left, right) => left.name.localeCompare(right.name, 'ko'));
}

export const fetchReceivedRequests = () =>
  listAll<FriendRequestSummaryResponse>(`${REQUESTS}/received`, requestSeq);

export const fetchSentRequests = () =>
  listAll<FriendRequestSummaryResponse>(`${REQUESTS}/sent`, requestSeq);

export async function deleteFriend(friendUserSeq: string) {
  await http.delete(`${FRIENDS}/${friendUserSeq}`, { keepalive: true });
}

export async function updateFriendMemo(friendUserSeq: string, memo: string) {
  const path = `${FRIENDS}/${friendUserSeq}/memo`;
  if (memo) await http.put(path, { json: { memo } });
  else await http.delete(path);
}

export async function acceptFriendRequest(friendRequestSeq: string) {
  await http.post(`${REQUESTS}/${friendRequestSeq}/accept`);
}

export async function declineFriendRequest(friendRequestSeq: string) {
  await http.post(`${REQUESTS}/${friendRequestSeq}/decline`, { keepalive: true });
}

export async function sendFriendRequest(receiverUserSeq: string) {
  const created = await readJson<{ result: FriendRequestResult }>(
    http.post(REQUESTS, { json: { receiverUserSeq: Number(receiverUserSeq) } }),
  );
  return created.result;
}

const INVITATIONS = `${FRIENDS}/invitations`;

export const issueFriendInvitation = () =>
  readJson<FriendInvitationResponse>(http.post(INVITATIONS));

export const fetchFriendInviter = (token: string) =>
  readJson<FriendInviterResponse>(http.get(`${INVITATIONS}/${token}`));

export async function acceptFriendInvitation(token: string) {
  const accepted = await readJson<{ result: FriendRequestResult }>(
    http.post(`${INVITATIONS}/${token}/accept`),
  );
  return accepted.result;
}
