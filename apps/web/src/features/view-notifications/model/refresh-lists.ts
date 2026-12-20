import type { QueryClient, QueryKey } from '@tanstack/react-query';

import { noteKeys } from '@/entities/letter';
import type { NotificationType } from '@/entities/notification';
import { inviteListQuery, loadPapers, paperListQuery } from '@/entities/rolling-paper';
import { readUserId } from '@/entities/user';

function afterIdle(client: QueryClient, queryKey: QueryKey, run: () => void) {
  const cache = client.getQueryCache();
  const waiting = new Set<string>(
    cache
      .findAll({ queryKey, fetchStatus: 'fetching' })
      .filter((query) => !query.isActive() || query.state.data === undefined)
      .map((query) => query.queryHash),
  );
  if (waiting.size === 0) return false;
  const stop = cache.subscribe(
    ({ query }: { query: { queryHash: string; state: { fetchStatus: string } } }) => {
      if (!waiting.has(query.queryHash) || query.state.fetchStatus !== 'idle') return;
      waiting.delete(query.queryHash);
      if (waiting.size > 0) return;
      stop();
      run();
    },
  );
  return true;
}

function refreshQueries(client: QueryClient, queryKey: QueryKey) {
  const invalidate = () => void client.invalidateQueries({ queryKey });
  invalidate();
  afterIdle(client, queryKey, invalidate);
}

function refreshPapers(client: QueryClient) {
  const { queryKey } = paperListQuery();
  const reload = () => {
    void client.invalidateQueries({ queryKey });
    if (client.getQueryCache().find({ queryKey })?.getObserversCount()) {
      void loadPapers(client).catch(() => undefined);
    }
  };
  if (!afterIdle(client, queryKey, reload)) reload();
}

export function refreshLists(client: QueryClient, type: NotificationType) {
  if (type === 'NOTE_RECEIVED') refreshQueries(client, noteKeys.box(readUserId(), 'received'));
  if (type === 'ROLLING_PAPER_INVITED') refreshQueries(client, inviteListQuery().queryKey);
  if (type === 'POST_IT_RECEIVED') refreshPapers(client);
}
