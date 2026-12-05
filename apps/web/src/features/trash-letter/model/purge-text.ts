export const PURGE_TEXT = {
  one: [
    '편지를 영구 삭제할까요?',
    '영구 삭제한 편지는 되돌릴 수 없어요. 보낸 사람의 기록은 그대로 남아요.',
    '영구 삭제',
  ],
  all: [
    '휴지통을 비울까요?',
    '휴지통에 있는 편지 {count}통이 모두 영구 삭제돼요. 영구 삭제한 편지는 되돌릴 수 없어요.',
    '비우기',
  ],
} as const;

export type PurgeKind = keyof typeof PURGE_TEXT;

export type PurgePending = { kind: PurgeKind; code: string };
