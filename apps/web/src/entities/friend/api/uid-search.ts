import { type Payload, readData, readErrorStatus } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

export type UidMatch = { userSeq: string; name: string };

type UserSummaryResponse = { userSeq: number; nickname: string };

const NOT_FOUND = 404;

export const UID_PATTERN = /^[A-Z0-9]{6}$/;

export const normalizeUid = (value: string) => value.trim().replace(/^#/, '').toUpperCase();

export async function findUserByUid(uid: string): Promise<UidMatch | null> {
  try {
    const user = readData(
      await http
        .get(`/api/users/uids/${encodeURIComponent(uid)}`)
        .json<Payload<UserSummaryResponse>>(),
    );
    return { userSeq: String(user.userSeq), name: user.nickname };
  } catch (error) {
    if (readErrorStatus(error) === NOT_FOUND) return null;
    throw error;
  }
}
