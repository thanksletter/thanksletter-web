import { useQuery } from '@tanstack/react-query';

import { paperMembersQuery } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';

import { paperPresence } from './paper-presence';
import type { PaperCursors } from './use-paper-cursors';
import type { PaperState } from './use-paper-state';

type PresenceDeps = { state: PaperState; paperCursors: PaperCursors };

export function usePaperPresence({ state, paperCursors }: PresenceDeps) {
  const group = state.access.group;
  const paperId = group ? (state.stored?.paperId ?? '') : '';
  const { data } = useQuery({ ...paperMembersQuery(paperId), enabled: paperId !== '' });
  if (!group) return null;
  return paperPresence({
    group,
    serverMembers: data,
    me: { userSeq: readUserSeq(), name: state.userName, style: paperCursors.style },
    cursors: paperCursors.cursors,
    live: paperCursors.live,
  });
}

export type PaperPresence = ReturnType<typeof usePaperPresence>;
