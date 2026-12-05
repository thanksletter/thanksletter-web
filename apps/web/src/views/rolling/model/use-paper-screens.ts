import { useRef, useState } from 'react';

import { type PaperOwner } from '@/entities/rolling-paper';

import { ownerOf } from './owner-of';
import type { GateKind, GateState } from './paper-texts';
import { normalizeSearch, ROUTE_PARAMS, type UrlMode, writeHistory } from './paper-url';
import type { NoteEditor } from './use-note-editor';
import type { PaperMenus } from './use-paper-menus';
import type { PaperState } from './use-paper-state';

export type PaperView = 'hub' | 'paper';

type ScreenDeps = { state: PaperState; editor: NoteEditor; menus: PaperMenus };

export function usePaperScreens({ state, editor, menus }: ScreenDeps) {
  const [view, setView] = useState<PaperView>('paper');
  const [gate, setGate] = useState<GateState | null>(null);
  const routedSearchRef = useRef<string | null>(null);

  function writeUrl(change: (url: URL) => void, mode: UrlMode) {
    writeHistory(change, mode);
    routedSearchRef.current = normalizeSearch(location.search);
  }

  function showGate(kind: GateKind, owner: PaperOwner | null = null) {
    editor.close();
    state.select(null);
    setGate({ kind, owner });
  }

  function loadPaper(key: string, mode: UrlMode = 'replace') {
    editor.close();
    state.select(null);
    const target = ownerOf(key);
    if (target?.group && !target.group.members.includes('mine')) {
      showGate('invalid');
      return;
    }
    setGate(null);
    const resolved = target ? key : 'mine';
    state.openPaper(resolved);
    menus.closeAll();
    setView('paper');
    writeUrl((url) => {
      ROUTE_PARAMS.forEach((name) => url.searchParams.delete(name));
      url.searchParams.set('of', resolved);
    }, mode);
  }

  function showHub(mode: UrlMode = 'replace') {
    editor.close();
    state.select(null);
    setGate(null);
    menus.setPaperMenu(false);
    state.setTitle('롤링 페이퍼');
    state.refresh();
    setView('hub');
    writeUrl((url) => ROUTE_PARAMS.forEach((name) => url.searchParams.delete(name)), mode);
  }

  return { view, gate, routedSearchRef, showGate, loadPaper, showHub };
}

export type PaperScreens = ReturnType<typeof usePaperScreens>;
