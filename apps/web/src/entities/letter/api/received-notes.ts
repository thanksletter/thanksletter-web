import { queryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { pageParams, readAllPages } from '@/shared/api/read-all-pages';

import type { Letter } from '../model/letter';
import { noteKeys } from './note-keys';
import { DELETED_USER, noteDate, notePages } from './note-paging';

type ReceivedNote = {
  noteSeq: number;
  senderUserSeq: number;
  senderNickname: string | null;
  receivedAt: string;
};

type Summary = ReceivedNote & {
  preview: string;
  hasPhoto: boolean;
  status: 'NEW' | 'UNREAD' | 'READ';
};
type Detail = ReceivedNote & {
  content: string;
  signature: string;
  photos: { fileId: string; url: string }[];
  readAt: string | null;
};

const baseLetter = (note: ReceivedNote) => ({
  code: String(note.noteSeq),
  from: { name: note.senderNickname ?? DELETED_USER, uid: String(note.senderUserSeq) },
  date: noteDate(note.receivedAt),
});

export const receivedQuery = (userId: string) => notePages<Summary>(userId, 'received');

export const unreadCountQuery = (userId: string) =>
  queryOptions({
    queryKey: noteKeys.unreadCount(userId),
    queryFn: async ({ signal }) => {
      const response = http.get('/api/notes/received/unread/count', { signal });
      return readData(await response.json<Payload<{ unreadCount: number }>>()).unreadCount;
    },
  });

export const receivedLetter = (note: Summary): Letter => ({
  ...baseLetter(note),
  to: { name: '', self: true },
  body: note.preview,
  status: note.status === 'READ' ? 'read' : 'unread',
  fresh: note.status === 'NEW',
});

export async function fetchReceivedLetter(
  code: string,
  name: string,
  signal: AbortSignal,
): Promise<Letter> {
  const note = readData(await http.get(`/api/notes/${code}`, { signal }).json<Payload<Detail>>());
  return {
    ...baseLetter(note),
    to: { name, self: true },
    body: note.content,
    sign: note.signature,
    photos: note.photos.map((photo) => photo.url),
    readAt: note.readAt ?? undefined,
  };
}

const SENDER_PAGE = 50;

export async function receivedSeqsFrom(senderSeq: string) {
  const notes = await readAllPages(
    async (index) =>
      readData(
        await http
          .get('/api/notes/received', { searchParams: pageParams(SENDER_PAGE, index) })
          .json<Payload<Summary[]>>(),
      ),
    (note) => note.noteSeq,
    SENDER_PAGE,
  );
  return notes
    .filter((note) => String(note.senderUserSeq) === senderSeq)
    .map((note) => note.noteSeq);
}
