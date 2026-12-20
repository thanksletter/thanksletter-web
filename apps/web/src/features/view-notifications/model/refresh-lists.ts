import type { QueryClient } from '@tanstack/react-query';

import { noteKeys } from '@/entities/letter';
import type { NotificationType } from '@/entities/notification';
import { inviteListQuery, loadPapers, paperListQuery } from '@/entities/rolling-paper';
import { readUserId } from '@/entities/user';

async function refreshPapers(client: QueryClient) {
  const { queryKey } = paperListQuery();
  void client.invalidateQueries({ queryKey });
  const shown = client.getQueryCache().find({ queryKey })?.getObserversCount();
  if (shown) await loadPapers(client).catch(() => undefined);
}

export function refreshLists(client: QueryClient, type: NotificationType) {
  if (type === 'NOTE_RECEIVED') {
    void client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), 'received') });
  }
  if (type === 'ROLLING_PAPER_INVITED') {
    void client.invalidateQueries({ queryKey: inviteListQuery().queryKey });
  }
  if (type === 'POST_IT_RECEIVED') void refreshPapers(client);
}
