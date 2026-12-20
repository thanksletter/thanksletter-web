import { useQueryClient } from '@tanstack/react-query';

import { prefetchPaper } from '@/entities/rolling-paper';

import type { UrlMode } from './paper-url';
import type { Dialogs } from './use-dialogs';
import type { NoteEditor } from './use-note-editor';
import { usePaperHistory } from './use-paper-history';
import type { PaperMenus } from './use-paper-menus';
import { usePaperRoutes } from './use-paper-routes';
import { usePaperScreens } from './use-paper-screens';
import type { PaperState } from './use-paper-state';

type NavigationDeps = {
  state: PaperState;
  editor: NoteEditor;
  menus: PaperMenus;
  dialogs: Dialogs;
  notify: (text: string) => void;
};

export function usePaperNavigation({ state, editor, menus, dialogs, notify }: NavigationDeps) {
  const queryClient = useQueryClient();
  const screens = usePaperScreens({ state, editor, menus, notify });
  const { route } = usePaperRoutes(screens);
  const { syncSearch, goBack } = usePaperHistory({ screens, route, menus, dialogs });
  const { view, gate, loadPaper, showHub, joinPaper, closePaper, retryPaper } = screens;

  return {
    view,
    gate,
    loadPaper: (key: string, mode?: UrlMode) => void loadPaper(key, mode),
    prepare: (key: string) => void prefetchPaper(queryClient, key),
    showHub: (mode?: UrlMode) => void showHub(mode),
    joinPaper,
    closePaper,
    retryPaper,
    goBack,
    syncSearch,
  };
}

export type PaperNavigation = ReturnType<typeof usePaperNavigation>;
