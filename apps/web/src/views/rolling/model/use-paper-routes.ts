import { linkKey, shareTokenFrom } from '@/entities/rolling-paper';
import { isSignedIn } from '@/entities/user';

import { normalizeSearch, type UrlMode } from './paper-url';
import type { PaperScreens } from './use-paper-screens';

export function usePaperRoutes(screens: PaperScreens) {
  const { routedSearchRef, showGate, loadPaper, showHub } = screens;

  function route(mode: UrlMode) {
    routeParams(mode);
    routedSearchRef.current = normalizeSearch(location.search);
  }

  function routeParams(mode: UrlMode) {
    const params = new URLSearchParams(location.search);
    const link = params.get('link');
    const owner = params.get('of');
    if (params.get('join')) showGate('invalid');
    else if (!isSignedIn()) showGate('login');
    else if (link) void loadPaper(linkKey(shareTokenFrom(link)), mode);
    else if (owner) void loadPaper(owner, mode);
    else void showHub(mode);
  }

  return { route };
}
