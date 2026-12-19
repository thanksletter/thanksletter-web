import { infiniteQueryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

const LIMIT = 20;

export const noteDate = (value: string) => new Date(value).toLocaleDateString('ko-KR');

export const noteDateTime = (value: string) => new Date(value).toLocaleString('ko-KR');

export const DELETED_USER = '탈퇴한 사용자';

export type NoteBox = 'received' | 'sent' | 'trash';

export type NoteKey = NoteBox | 'draft' | 'detail';

export const noteBoxKey = (userId: string, box: NoteKey) => ['notes', userId, box];

export const notePages = <T extends { noteSeq: number }>(userId: string, box: NoteBox) =>
  infiniteQueryOptions({
    queryKey: noteBoxKey(userId, box),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams =
        pageParam === undefined ? { limit: LIMIT } : { limit: LIMIT, index: pageParam };
      return readData(
        await http.get(`/api/notes/${box}`, { searchParams, signal }).json<Payload<T[]>>(),
      );
    },
    getNextPageParam: (page) => (page.length === LIMIT ? page.at(-1)?.noteSeq : undefined),
  });
