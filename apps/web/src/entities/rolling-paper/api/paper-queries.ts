import { type QueryClient, queryOptions } from '@tanstack/react-query';

import type { RollingNote } from '../model/paper';
import {
  linkTokenOf,
  type ListedPaper,
  MINE,
  type StoredPaper,
  toListedPaper,
  toStoredPaper,
} from '../model/stored-paper';
import {
  fetchLinkOpen,
  fetchPaper,
  fetchPaperList,
  fetchPaperMembers,
  fetchReceivedInvites,
  fetchSharedPaper,
} from './rolling-paper-api';

export const noteMutationKey = ['rolling-paper-note'] as const;

const REFRESH_ATTEMPTS = 3;

export const paperKeys = {
  all: ['rolling-papers'] as const,
  list: () => [...paperKeys.all, 'list'] as const,
  detail: (key: string) => [...paperKeys.all, 'detail', key] as const,
  invites: () => [...paperKeys.all, 'invites'] as const,
  shareLink: (shareToken: string) => [...paperKeys.all, 'share-link', shareToken] as const,
  members: (paperId: string) => [...paperKeys.all, 'members', paperId] as const,
};

const fetchPapers = async () => (await fetchPaperList()).map(toListedPaper);

async function fetchMyPaper(queryClient: QueryClient) {
  const listed = cachedPapers(queryClient).find((paper) => paper.key === MINE);
  const cached = listed && (await fetchPaper(listed.paperId).catch(() => null));
  if (cached) return toStoredPaper(cached);
  const mine = (await fetchPapers()).find((paper) => paper.key === MINE);
  return mine ? toStoredPaper(await fetchPaper(mine.paperId)) : null;
}

async function fetchStoredPaper(queryClient: QueryClient, key: string) {
  const linkToken = linkTokenOf(key);
  if (linkToken) return toStoredPaper(await fetchSharedPaper(linkToken), linkToken);
  return key === MINE ? fetchMyPaper(queryClient) : toStoredPaper(await fetchPaper(key));
}

export const paperListQuery = () =>
  queryOptions({ queryKey: paperKeys.list(), queryFn: fetchPapers });

export const paperMembersQuery = (paperId: string) =>
  queryOptions({
    queryKey: paperKeys.members(paperId),
    queryFn: () => fetchPaperMembers(paperId),
    retry: false,
  });

export const inviteListQuery = () =>
  queryOptions({ queryKey: paperKeys.invites(), queryFn: fetchReceivedInvites });

export const shareLinkQuery = (shareToken: string) =>
  queryOptions({
    queryKey: paperKeys.shareLink(shareToken),
    queryFn: () => fetchLinkOpen(shareToken),
    staleTime: 0,
  });

export const paperQuery = (key: string) =>
  queryOptions({
    queryKey: paperKeys.detail(key),
    queryFn: ({ client }) => fetchStoredPaper(client, key),
  });

function savePaper(queryClient: QueryClient, key: string, paper: StoredPaper | null) {
  if (paper && paper.key !== key) queryClient.setQueryData(paperKeys.detail(paper.key), paper);
  return paper;
}

export async function loadPaper(queryClient: QueryClient, key: string) {
  const paper = await queryClient.fetchQuery({ ...paperQuery(key), staleTime: 0 });
  return savePaper(queryClient, key, paper);
}

export async function prefetchPaper(queryClient: QueryClient, key: string) {
  if (!cachedPaper(queryClient, key)) await queryClient.prefetchQuery(paperQuery(key));
}

type NoteChange = { paperKey?: string; paper?: { key: string } } | undefined;

function isChangingNotes(queryClient: QueryClient, key: string) {
  const shownKey = cachedPaper(queryClient, key)?.key ?? key;
  const changes = queryClient
    .getMutationCache()
    .findAll({ mutationKey: noteMutationKey, status: 'pending' });
  return changes.some(({ state }) => {
    const change = state.variables as NoteChange;
    const changedKey = change?.paperKey ?? change?.paper?.key;
    return changedKey === undefined || changedKey === shownKey;
  });
}

function settleNoteChanges(queryClient: QueryClient, key: string) {
  if (!isChangingNotes(queryClient, key)) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const stop = queryClient.getMutationCache().subscribe(() => {
      if (isChangingNotes(queryClient, key)) return;
      stop();
      resolve();
    });
  });
}

export async function refreshPaper(queryClient: QueryClient, key: string) {
  for (let attempt = 0; attempt < REFRESH_ATTEMPTS; attempt += 1) {
    await settleNoteChanges(queryClient, key);
    const before = cachedPaper(queryClient, key);
    const wasChanging = isChangingNotes(queryClient, key);
    const paper = await fetchStoredPaper(queryClient, key);
    const changed =
      wasChanging || isChangingNotes(queryClient, key) || cachedPaper(queryClient, key) !== before;
    if (!changed) {
      if (paper) queryClient.setQueryData(paperKeys.detail(key), paper);
      return savePaper(queryClient, key, paper);
    }
  }
  return cachedPaper(queryClient, key);
}

export const forgetPaper = (queryClient: QueryClient, key: string) =>
  queryClient.removeQueries({ queryKey: paperKeys.detail(key) });

export const loadPapers = (queryClient: QueryClient) =>
  queryClient.fetchQuery({ ...paperListQuery(), staleTime: 0 });

export function cachedPaper(queryClient: QueryClient, key: string) {
  const paper = queryClient.getQueryData(paperQuery(key).queryKey) ?? null;
  if (!paper || paper.key === key) return paper;
  return queryClient.getQueryData(paperQuery(paper.key).queryKey) ?? paper;
}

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
  change: (papers: ListedPaper[]) => ListedPaper[],
) {
  queryClient.setQueryData(paperListQuery().queryKey, (papers) => papers && change(papers));
}
