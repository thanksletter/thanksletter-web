export const GUEST_NOTE_LINK_TOKEN_LENGTH = 32;

export const GUEST_NOTE_LOCK = { maxAttempts: 5, minutes: 30 } as const;

export const GUEST_NOTE_VIEW_TEXT = {
  lockedTitle: '비밀번호를 입력해 주세요',
  passwordLabel: '비밀번호',
  open: '열람하기',
  opening: '여는 중',
  replyPasswordTitle: '답장하려면 받은 쪽지 비밀번호를 다시 한번 입력해 주세요',
  replyWrite: '답장 쓰기',
  replyWriting: '확인하는 중',
  wrongPassword: '비밀번호가 올바르지 않아요.',
  locked: `비밀번호를 ${GUEST_NOTE_LOCK.maxAttempts}번 틀려 ${GUEST_NOTE_LOCK.minutes}분 동안 열람할 수 없어요.`,
  replyConflict: '이미 다른 사람이 답장하기를 수락한 쪽지예요.',
  expiredTitle: '열람 기간이 지난 쪽지예요.',
  missingTitle: '쪽지를 찾을 수 없어요.',
  noteLabel: '쪽지 내용',
  sentBy: (name: string) => `${name}님이 보낸 쪽지`,
  signedBy: (signature: string) => `${signature} 드림`,
  expiresOn: (date: string) => `이 쪽지는 ${date}까지 열람할 수 있어요.`,
} as const;
