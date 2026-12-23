import { infiniteQueryOptions, type QueryClient } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import { noteKeys } from './note-keys';

const SENT_GUEST_NOTES = '/api/guest-notes/sent';
const LIMIT = 20;

export type SentGuestNoteSummary = {
  guestNoteSeq: number;
  linkToken: string;
  preview: string;
  sentAt: string;
  expiresAt: string;
};

export const sentGuestNoteQuery = (userId: string) =>
  infiniteQueryOptions({
    queryKey: noteKeys.sentGuestNotes(userId),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams =
        pageParam === undefined ? { limit: LIMIT } : { limit: LIMIT, index: pageParam };
      return readData(
        await http
          .get(SENT_GUEST_NOTES, { searchParams, signal })
          .json<Payload<SentGuestNoteSummary[]>>(),
      );
    },
    getNextPageParam: (page) => (page.length === LIMIT ? page.at(-1)?.guestNoteSeq : undefined),
  });

export function removeCachedGuestNote(client: QueryClient, userId: string, guestNoteSeq: number) {
  client.setQueryData(
    sentGuestNoteQuery(userId).queryKey,
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => page.filter((note) => note.guestNoteSeq !== guestNoteSeq)),
      },
  );
}

export async function deleteSentGuestNote(guestNoteSeq: number) {
  await http.delete(`${SENT_GUEST_NOTES}/${guestNoteSeq}`);
}
