export const REPLY_GUEST_NOTE_TEXT = {
  reply: (name: string) => `${name} 님에게 답장하기`,
  loginTitle: '로그인이 필요해요',
  loginBody: (name: string) => `${name} 님에게 답장하려면 먼저 로그인해야 해요.`,
  login: '로그인하기',
  close: '닫기',
} as const;
