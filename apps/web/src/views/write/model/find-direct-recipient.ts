import { findMemberById, findPersonByUid, type Member } from '@/entities/friend';
import { readUserId } from '@/entities/user';

import type { Recipient } from './types';

type DirectResult = { recipient: Recipient; member?: Member } | { error: string };

export function findDirectRecipient(id: string): DirectResult {
  if (id === readUserId()) return { error: '내 ID예요. 받는 사람의 ID를 입력해 주세요.' };
  const member = findMemberById(id);
  if (!member) return { error: '이 ID를 쓰는 사람을 찾지 못했어요.' };
  const existing = findPersonByUid(member.uid);
  if (existing) {
    const { name, uid, tone } = existing;
    return { recipient: { name, uid, tone } };
  }
  return { recipient: member, member };
}
