export const DRAFTS_TEXT = {
  title: '임시 저장',
  loading: '임시 저장 목록을 불러오는 중이에요',
  noRecipient: '받는 사람 없음',
  noPreview: '아직 쓴 내용이 없어요',
  removeOn: (date: string) => `${date} 삭제`,
  continueLabel: (name: string) => `${name} 임시 저장 이어 쓰기`,
  deleteLabel: (name: string) => `${name} 임시 저장 삭제`,
  delete: '삭제',
  emptyTitle: '임시 저장한 편지가 없어요',
  emptyBody: '편지를 쓰다 나갈 때 임시 저장하면 여기에 모여요.',
  emptyAction: '편지 쓰기',
} as const;
