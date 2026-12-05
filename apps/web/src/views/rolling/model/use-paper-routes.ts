import { useRef } from 'react';

import { findGroup, isSolo, ownerOfLink } from '@/entities/rolling-paper';
import { isSignedIn } from '@/entities/user';
import { joinRollingPaper } from '@/features/join-rolling-paper';

import { ownerOf } from './owner-of';
import { normalizeSearch, type UrlMode } from './paper-url';
import type { PaperScreens } from './use-paper-screens';

export function usePaperRoutes(screens: PaperScreens, notify: (text: string) => void) {
  const { routedSearchRef, showGate, loadPaper, showHub } = screens;
  const joining = useRef<string | null>(null);

  function routeInvite(code: string, mode: UrlMode) {
    const group = findGroup(code);
    joining.current = group?.id ?? null;
    if (!group || isSolo(group)) showGate('invalid');
    else if (!isSignedIn()) showGate('invite', ownerOf(group.id));
    else if (group.members.includes('mine')) loadPaper(group.id, mode);
    else showGate('join', ownerOf(group.id));
  }

  function route(mode: UrlMode) {
    routeParams(mode);
    routedSearchRef.current = normalizeSearch(location.search);
  }

  function routeParams(mode: UrlMode) {
    const params = new URLSearchParams(location.search);
    const join = params.get('join');
    if (join) {
      routeInvite(join, mode);
      return;
    }
    const link = params.get('link');
    const linkedKey = link ? ownerOfLink(link) : null;
    const ownerKey = link ? linkedKey : (params.get('of') ?? 'mine');
    if (link && !linkedKey) showGate('invalid');
    else if (!isSignedIn()) showGate('login', ownerKey === 'mine' ? null : ownerOf(ownerKey ?? ''));
    else if (!link && !params.get('of')) showHub(mode);
    else loadPaper(ownerKey ?? 'mine', mode);
  }

  function join() {
    const joined = joinRollingPaper(joining.current ?? '');
    if (!joined) return;
    loadPaper(joined.groupId, 'replace');
    notify(joined.message);
  }

  return { route, join };
}
