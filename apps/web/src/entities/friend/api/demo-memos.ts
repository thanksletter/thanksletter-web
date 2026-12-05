import { readJSON, writeJSON } from '@/shared/lib/store';

const MEMO_KEY = 'thanksletter.demo.friend-memo';

function readMemos() {
  return readJSON<Record<string, string>>(MEMO_KEY, () => ({}));
}

export const readMemo = (id: string) => readMemos()[id] ?? '';

export function saveMemo(id: string, text: string) {
  const memos = readMemos();
  if (text) memos[id] = text;
  else delete memos[id];
  writeJSON(MEMO_KEY, memos);
}
