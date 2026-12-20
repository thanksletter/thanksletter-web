import { infiniteQueryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import { type NoteBox, noteKeys, type SearchBox } from './note-keys';

const LIMIT = 20;

export const noteDate = (value: string) => new Date(value).toLocaleDateString('ko-KR');

export const noteDateTime = (value: string) => new Date(value).toLocaleString('ko-KR');

export const DELETED_USER = '탈퇴한 사용자';

const pageParamsOf = (pageParam: number | undefined) =>
  pageParam === undefined ? { limit: LIMIT } : { limit: LIMIT, index: pageParam };

const nextPageParam = (page: { noteSeq: number }[]) =>
  page.length === LIMIT ? page.at(-1)?.noteSeq : undefined;

export const noteSearchPages = <T extends { noteSeq: number }>(
  userId: string,
  box: SearchBox,
  keyword: string,
) =>
  infiniteQueryOptions({
    queryKey: noteKeys.search(userId, box, keyword),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams = { keyword, ...pageParamsOf(pageParam) };
      return readData(
        await http.get(`/api/notes/${box}/search`, { searchParams, signal }).json<Payload<T[]>>(),
      );
    },
    getNextPageParam: nextPageParam,
  });

export const notePages = <T extends { noteSeq: number }>(userId: string, box: NoteBox) =>
  infiniteQueryOptions({
    queryKey: noteKeys.box(userId, box),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams = pageParamsOf(pageParam);
      return readData(
        await http.get(`/api/notes/${box}`, { searchParams, signal }).json<Payload<T[]>>(),
      );
    },
    getNextPageParam: nextPageParam,
  });
