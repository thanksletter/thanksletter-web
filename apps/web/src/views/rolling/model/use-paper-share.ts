import { useQuery } from '@tanstack/react-query';

import { shareLinkQuery } from '@/entities/rolling-paper';
import { useShareLink } from '@/features/share-rolling-paper';

import type { PaperAccess } from './paper-access';

type PaperShareDeps = { access: PaperAccess; pending: boolean; notify: (text: string) => void };

export function usePaperShare({ access, pending, notify }: PaperShareDeps) {
  const { data: open, isLoading } = useQuery({
    ...shareLinkQuery(access.shareToken ?? ''),
    enabled: access.shareToken !== null,
  });
  return useShareLink(
    { ...access, closed: open === false, checking: isLoading || pending },
    notify,
  );
}
