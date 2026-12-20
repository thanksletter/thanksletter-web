import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';

const readMemos = () => readMemberValue<Record<string, string>>('friend-memo', () => ({}));

export const readMemo = (id: string) => readMemos()[id] ?? '';

export function saveMemo(id: string, text: string) {
  const memos = readMemos();
  if (text) memos[id] = text;
  else delete memos[id];
  writeMemberValue('friend-memo', memos);
}
