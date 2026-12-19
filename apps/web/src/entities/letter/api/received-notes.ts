import { infiniteQueryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import type { Letter } from '../model/letter';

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

const limit = 20;
const baseLetter = (note: ReceivedNote) => ({
  code: String(note.noteSeq),
  from: { name: note.senderNickname ?? '탈퇴한 사용자', uid: String(note.senderUserSeq) },
  date: new Date(note.receivedAt).toLocaleDateString('ko-KR'),
});

export const receivedQuery = (userId: string) =>
  infiniteQueryOptions({
    queryKey: ['notes', userId, 'received'],
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams = pageParam === undefined ? { limit } : { limit, index: pageParam };
      return readData(
        await http.get('/api/notes/received', { searchParams, signal }).json<Payload<Summary[]>>(),
      );
    },
    getNextPageParam: (page) => (page.length === limit ? page.at(-1)?.noteSeq : undefined),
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
