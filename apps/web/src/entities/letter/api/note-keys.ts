export type NoteBox = 'received' | 'sent' | 'trash';

export const noteKeys = {
  all: ['notes'] as const,
  user: (userId: string) => [...noteKeys.all, userId] as const,
  box: (userId: string, box: NoteBox) => [...noteKeys.user(userId), box] as const,
  unreadCount: (userId: string) => [...noteKeys.box(userId, 'received'), 'unread-count'] as const,
  drafts: (userId: string) => [...noteKeys.user(userId), 'drafts'] as const,
  draftDetail: (userId: string, draftId: string) => [...noteKeys.drafts(userId), draftId] as const,
  detail: (userId: string, kind: string | null, code: string, userName: string) =>
    [...noteKeys.user(userId), 'detail', kind, code, userName] as const,
};
