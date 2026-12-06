import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

import { routes } from '@/shared/config/routes';
import { cameFromSite, inPageEntry, markFromSite } from '@/shared/lib/site-history';

import { normalizeSearch, type UrlMode } from './paper-url';
import type { Dialogs } from './use-dialogs';
import type { PaperMenus } from './use-paper-menus';
import type { PaperScreens } from './use-paper-screens';

type HistoryDeps = {
  screens: PaperScreens;
  route: (mode: UrlMode) => void;
  menus: PaperMenus;
  dialogs: Dialogs;
};

export function usePaperHistory({ screens, route, menus, dialogs }: HistoryDeps) {
  const router = useRouter();
  const { view, routedSearchRef, showHub } = screens;

  function syncSearch(search: string) {
    if (routedSearchRef.current === null || routedSearchRef.current === normalizeSearch(search))
      return;
    markFromSite();
    closeLayers();
    route('replace');
  }

  function goBack() {
    if (inPageEntry() || (view !== 'paper' && history.length > 1 && cameFromSite())) history.back();
    else if (view === 'paper') void showHub('replace');
    else router.replace(routes.home);
  }

  const onMount = useEffectEvent(() => route('replace'));
  function closeLayers() {
    menus.closeAll();
    dialogs.closeDialog('members');
    dialogs.closeDialog('group');
    dialogs.closeDialog('background');
  }

  const onPopState = useEffectEvent(() => {
    closeLayers();
    route('none');
  });

  useEffect(() => {
    const frame = requestAnimationFrame(() => onMount());
    const listener = () => onPopState();
    window.addEventListener('popstate', listener);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', listener);
    };
  }, []);

  return { syncSearch, goBack };
}
