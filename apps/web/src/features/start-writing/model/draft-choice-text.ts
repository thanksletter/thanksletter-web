export const DRAFT_CHOICE_TEXT = {
  title: '쓰던 편지가 있어요',
  body: (name?: string) =>
    `${name ? `${name} 님에게 ` : ''}쓰던 편지를 이어서 작성할 수 있어요. 새로 쓰면 쓰던 편지는 삭제돼요.`,
  resume: '이어 쓰기',
  startNew: '새로 쓰기',
} as const;
