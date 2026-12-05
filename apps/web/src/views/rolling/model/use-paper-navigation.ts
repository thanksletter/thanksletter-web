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
  const screens = usePaperScreens({ state, editor, menus });
  const { route, join } = usePaperRoutes(screens, notify);
  const { syncSearch, goBack } = usePaperHistory({ screens, route, menus, dialogs });
  const { view, gate, loadPaper, showHub } = screens;

  return { view, gate, loadPaper, showHub, join, goBack, syncSearch };
}

export type PaperNavigation = ReturnType<typeof usePaperNavigation>;
