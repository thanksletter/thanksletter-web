import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { paperMembersQuery } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';

import { paperPresence } from './paper-presence';
import type { PaperCursors } from './use-paper-cursors';
import type { PaperState } from './use-paper-state';

type PresenceDeps = { state: PaperState; paperCursors: PaperCursors };

export function usePaperPresence({ state, paperCursors }: PresenceDeps) {
  const queryClient = useQueryClient();
  const group = state.access.group;
  const paperId = group ? (state.stored?.paperId ?? '') : '';
  const refreshedFor = useRef('');
  const { data } = useQuery({ ...paperMembersQuery(paperId), enabled: paperId !== '' });
  const unlisted =
    data === undefined
      ? ''
      : [...paperCursors.cursors.keys()]
          .filter((userSeq) => !data.some((member) => member.userSeq === userSeq))
          .sort((left, right) => left - right)
          .join();

  useEffect(() => {
    if (unlisted === '') {
      refreshedFor.current = '';
      return;
    }
    if (refreshedFor.current === unlisted) return;
    refreshedFor.current = unlisted;
    void queryClient.invalidateQueries({ queryKey: paperMembersQuery(paperId).queryKey });
  }, [unlisted, paperId, queryClient]);

  if (!group && !paperCursors.live) return null;
  return paperPresence({
    group,
    serverMembers: data,
    me: { userSeq: readUserSeq(), name: state.userName, style: paperCursors.style },
    cursors: paperCursors.cursors,
    live: paperCursors.live,
  });
}

export type PaperPresence = ReturnType<typeof usePaperPresence>;
