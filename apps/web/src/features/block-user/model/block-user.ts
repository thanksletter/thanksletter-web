import { block, blockUser } from '@/entities/friend';
import type { Letter } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';
import { today } from '@/shared/lib/date';

export const blockIdOf = (letter: Letter) =>
  `${letter.code}-${letter.from.uid ?? letter.from.name}`;

export function blockLetterSender(letter: Letter) {
  const { from } = letter;
  block({ id: blockIdOf(letter), name: from.name, uid: from.uid, date: today() });
  return `${from.name} 님을 차단했어요. 이제 이 사람의 편지를 받지 않아요.`;
}

export async function blockNoteAuthor(userSeq: number, name: string) {
  const id = String(userSeq);
  const blocker = readUserSeq();
  await blockUser(id);
  if (readUserSeq() === blocker) block({ id, name, uid: id, date: today() });
  return `${name} 님을 차단했어요. 이 사람의 포스트잇은 더 보이지 않아요.`;
}
