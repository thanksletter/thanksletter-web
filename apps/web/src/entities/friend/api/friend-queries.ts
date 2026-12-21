import { queryOptions } from '@tanstack/react-query';

import { fetchFriendInviter, fetchNoteRecipients, issueFriendInvitation } from './friend-api';

export const friendKeys = {
  noteRecipients: (userSeq: number | undefined) => ['note-recipient-friends', userSeq] as const,
  invitation: (userSeq: number | undefined) => ['friend-invitation', userSeq] as const,
  inviter: (code: string) => ['friend-inviter', code] as const,
};

export const noteRecipientsQuery = (userSeq: number | undefined) =>
  queryOptions({
    queryKey: friendKeys.noteRecipients(userSeq),
    queryFn: fetchNoteRecipients,
    staleTime: 0,
    retry: false,
    networkMode: 'always',
  });

export const invitationQuery = (userSeq: number | undefined) =>
  queryOptions({
    queryKey: friendKeys.invitation(userSeq),
    queryFn: issueFriendInvitation,
    staleTime: Infinity,
    retry: false,
  });

export const inviterQuery = (code: string) =>
  queryOptions({
    queryKey: friendKeys.inviter(code),
    queryFn: () => fetchFriendInviter(code),
    retry: false,
  });
