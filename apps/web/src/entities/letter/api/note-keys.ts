export type NoteBox = 'received' | 'sent' | 'trash';

export const noteKeys = {
  all: ['notes'] as const,
  user: (userId: string) => [...noteKeys.all, userId] as const,
  box: (userId: string, box: NoteBox) => [...noteKeys.user(userId), box] as const,
  draft: (userId: string) => [...noteKeys.user(userId), 'draft'] as const,
  draftRestore: (userId: string, entryId: string) =>
    [...noteKeys.draft(userId), 'restore', entryId] as const,
  detail: (userId: string, kind: string | null, code: string, userName: string) =>
    [...noteKeys.user(userId), 'detail', kind, code, userName] as const,
};
