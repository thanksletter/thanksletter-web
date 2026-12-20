import { type QueryClient, queryOptions } from '@tanstack/react-query';

import type { RollingNote } from '../model/paper';
import { linkTokenOf, MINE, type StoredPaper, toStoredPaper } from '../model/stored-paper';
import {
  fetchPaper,
  fetchPaperList,
  fetchPaperMembers,
  fetchReceivedInvites,
  fetchSharedPaper,
} from './rolling-paper-api';

export const noteMutationKey = ['rolling-paper-note'] as const;

export const paperKeys = {
  all: ['rolling-papers'] as const,
  list: () => [...paperKeys.all, 'list'] as const,
  count: () => [...paperKeys.all, 'count'] as const,
  detail: (key: string) => [...paperKeys.all, 'detail', key] as const,
  invites: () => [...paperKeys.all, 'invites'] as const,
  members: (paperId: string) => [...paperKeys.all, 'members', paperId] as const,
};

async function fetchPapers(only?: 'PERSONAL') {
  const summaries = await fetchPaperList();
  const picked = only ? summaries.filter((summary) => summary.paperType === only) : summaries;
  const details = await Promise.all(picked.map((summary) => fetchPaper(summary.rollingPaperId)));
  return details.map((detail) => toStoredPaper(detail));
}

async function fetchStoredPaper(key: string) {
  const linkToken = linkTokenOf(key);
  if (linkToken) return toStoredPaper(await fetchSharedPaper(linkToken), linkToken);
  if (key !== MINE) return toStoredPaper(await fetchPaper(key));
  const papers = await fetchPapers('PERSONAL');
  return papers.find((paper) => paper.key === MINE) ?? null;
}

export const paperListQuery = () =>
  queryOptions({ queryKey: paperKeys.list(), queryFn: () => fetchPapers() });

export const paperCountQuery = () =>
  queryOptions({
    queryKey: paperKeys.count(),
    queryFn: async () => (await fetchPaperList()).length,
  });

export const paperMembersQuery = (paperId: string) =>
  queryOptions({
    queryKey: paperKeys.members(paperId),
    queryFn: () => fetchPaperMembers(paperId),
    retry: false,
  });

export const inviteListQuery = () =>
  queryOptions({ queryKey: paperKeys.invites(), queryFn: fetchReceivedInvites });

export const paperQuery = (key: string) =>
  queryOptions({ queryKey: paperKeys.detail(key), queryFn: () => fetchStoredPaper(key) });

export async function loadPaper(queryClient: QueryClient, key: string) {
  const paper = await queryClient.fetchQuery({ ...paperQuery(key), staleTime: 0 });
  if (paper && paper.key !== key) queryClient.setQueryData(paperKeys.detail(paper.key), paper);
  return paper;
}

export const loadPapers = (queryClient: QueryClient) =>
  queryClient.fetchQuery({ ...paperListQuery(), staleTime: 0 });

export const cachedPaper = (queryClient: QueryClient, key: string) =>
  queryClient.getQueryData(paperQuery(key).queryKey) ?? null;

export const cachedPapers = (queryClient: QueryClient) =>
  queryClient.getQueryData(paperListQuery().queryKey) ?? [];

export function setPaper(queryClient: QueryClient, key: string, change: Partial<StoredPaper>) {
  queryClient.setQueryData(paperQuery(key).queryKey, (paper) => paper && { ...paper, ...change });
}

export function setPaperNotes(
  queryClient: QueryClient,
  key: string,
  change: (notes: RollingNote[]) => RollingNote[],
) {
  queryClient.setQueryData(
    paperQuery(key).queryKey,
    (paper) => paper && { ...paper, notes: change(paper.notes) },
  );
}

export function setPapers(
  queryClient: QueryClient,
  change: (papers: StoredPaper[]) => StoredPaper[],
) {
  queryClient.setQueryData(paperListQuery().queryKey, (papers) => papers && change(papers));
}
