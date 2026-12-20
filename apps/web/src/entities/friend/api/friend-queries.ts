import { queryOptions } from '@tanstack/react-query';

import { fetchFriendInviter, fetchNoteRecipients, fetchReceivedRequests } from './friend-api';

export const friendKeys = {
  noteRecipients: (userSeq: number | undefined) => ['note-recipient-friends', userSeq] as const,
  inviter: (code: string) => ['friend-inviter', code] as const,
  receivedRequests: () => ['friend-requests', 'received'] as const,
};

export const noteRecipientsQuery = (userSeq: number | undefined) =>
  queryOptions({
    queryKey: friendKeys.noteRecipients(userSeq),
    queryFn: fetchNoteRecipients,
    retry: false,
    networkMode: 'always',
  });

export const inviterQuery = (code: string) =>
  queryOptions({
    queryKey: friendKeys.inviter(code),
    queryFn: () => fetchFriendInviter(code),
    retry: false,
  });

export const receivedRequestsQuery = () =>
  queryOptions({ queryKey: friendKeys.receivedRequests(), queryFn: fetchReceivedRequests });
