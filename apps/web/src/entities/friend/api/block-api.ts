import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import { type BlockedPerson, readBlocked, saveBlocked } from './demo-blocked';

const BLOCKS = '/api/users/blocks';
const LIST_LIMIT = 50;

type UserBlockSummaryResponse = { userBlockSeq: number; userSeq: number; nickname: string };

const toBlocked = ({ userSeq, nickname }: UserBlockSummaryResponse): BlockedPerson => ({
  id: String(userSeq),
  name: nickname,
  uid: String(userSeq),
  date: '',
});

export async function syncBlocked() {
  const payload = await http
    .get(BLOCKS, { searchParams: { limit: LIST_LIMIT } })
    .json<Payload<UserBlockSummaryResponse[]>>();
  saveBlocked(readData(payload).map(toBlocked));
  return readBlocked();
}

export async function blockUser(userSeq: string) {
  await http.post(BLOCKS, { json: { blockedUserSeq: Number(userSeq) } });
}

export async function unblockUser(userSeq: string) {
  await http.delete(`${BLOCKS}/${userSeq}`);
}
