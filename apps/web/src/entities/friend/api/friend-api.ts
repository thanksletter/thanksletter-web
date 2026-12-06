import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import {
  type FriendInvitationResponse,
  type FriendRequestResult,
  type FriendRequestSummaryResponse,
  type FriendSummaryResponse,
} from '../model/server-friend';

const FRIENDS = '/api/friends';
const REQUESTS = `${FRIENDS}/requests`;
const LIST_LIMIT = 50;

const readJson = async <T>(request: ReturnType<typeof http.get>) =>
  readData(await request.json<Payload<T>>());

const list = <T>(path: string) =>
  readJson<T[]>(http.get(path, { searchParams: { limit: LIST_LIMIT } }));

export const fetchFriends = () => list<FriendSummaryResponse>(FRIENDS);

export const fetchReceivedRequests = () =>
  list<FriendRequestSummaryResponse>(`${REQUESTS}/received`);

export const fetchSentRequests = () => list<FriendRequestSummaryResponse>(`${REQUESTS}/sent`);

export async function deleteFriend(friendUserSeq: string) {
  await http.delete(`${FRIENDS}/${friendUserSeq}`);
}

export async function acceptFriendRequest(friendRequestSeq: string) {
  await http.post(`${REQUESTS}/${friendRequestSeq}/accept`);
}

export async function declineFriendRequest(friendRequestSeq: string) {
  await http.post(`${REQUESTS}/${friendRequestSeq}/decline`);
}

export async function sendFriendRequest(receiverUserSeq: string) {
  const created = await readJson<{ result: FriendRequestResult }>(
    http.post(REQUESTS, { json: { receiverUserSeq: Number(receiverUserSeq) } }),
  );
  return created.result;
}

export const issueFriendInvitation = () =>
  readJson<FriendInvitationResponse>(http.post(`${FRIENDS}/invitations`));
