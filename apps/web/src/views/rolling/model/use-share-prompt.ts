import { useQuery } from '@tanstack/react-query';

import { MINE, paperQuery, shareLinkQuery } from '@/entities/rolling-paper';
import { useShareLink } from '@/features/share-rolling-paper';

import type { PaperAccess } from './paper-access';
import type { SharePrompt } from './paper-guide';

type SharePromptDeps = {
  prompt: SharePrompt | null;
  access: PaperAccess;
  notify: (text: string) => void;
};

export function useSharePrompt({ prompt, access, notify }: SharePromptDeps) {
  const forMine = prompt?.kind === 'mine';
  const { data: mine, isLoading: mineLoading } = useQuery({
    ...paperQuery(MINE),
    enabled: forMine,
  });
  const shareToken = prompt?.kind === 'group' ? prompt.shareToken : (mine?.shareToken ?? null);
  const { data: open, isLoading: openLoading } = useQuery({
    ...shareLinkQuery(shareToken ?? ''),
    enabled: shareToken !== null,
  });
  return useShareLink(
    {
      paper: null,
      group: forMine ? null : access.group,
      shareToken,
      owner: forMine,
      closed: open === false,
      checking: (forMine && mineLoading) || openLoading,
    },
    notify,
  );
}
