import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useRef, useState } from 'react';

import {
  loadPaper as loadStoredPaper,
  loadPapers,
  type PaperOwner,
} from '@/entities/rolling-paper';

import type { GateKind, GateState } from './paper-texts';
import { normalizeSearch, ROUTE_PARAMS, type UrlMode, writeHistory } from './paper-url';
import type { NoteEditor } from './use-note-editor';
import type { PaperMenus } from './use-paper-menus';
import type { PaperState } from './use-paper-state';

export type PaperView = 'hub' | 'paper';

type ScreenDeps = {
  state: PaperState;
  editor: NoteEditor;
  menus: PaperMenus;
  notify: (text: string) => void;
};

export function usePaperScreens({ state, editor, menus, notify }: ScreenDeps) {
  const queryClient = useQueryClient();
  const [view, setView] = useState<PaperView>('paper');
  const [gate, setGate] = useState<GateState | null>(null);
  const routedSearchRef = useRef<string | null>(null);
  const requestRef = useRef(0);

  function writeUrl(change: (url: URL) => void, mode: UrlMode) {
    writeHistory(change, mode);
    routedSearchRef.current = normalizeSearch(location.search);
  }

  function showGate(kind: GateKind, owner: PaperOwner | null = null) {
    requestRef.current += 1;
    editor.close();
    state.select(null);
    setGate({ kind, owner });
  }

  async function loadPaper(key: string, mode: UrlMode = 'replace') {
    editor.close();
    state.select(null);
    const request = ++requestRef.current;
    const loaded = await loadStoredPaper(queryClient, key).catch(() => null);
    if (request !== requestRef.current) return;
    if (!loaded) {
      showGate('invalid');
      return;
    }
    setGate(null);
    state.openPaper(loaded.key);
    menus.closeAll();
    setView('paper');
    writeUrl((url) => {
      ROUTE_PARAMS.forEach((name) => url.searchParams.delete(name));
      if (loaded.linkToken) url.searchParams.set('link', loaded.linkToken);
      else url.searchParams.set('of', loaded.key);
    }, mode);
  }

  async function showHub(mode: UrlMode = 'replace') {
    editor.close();
    state.select(null);
    setGate(null);
    menus.setPaperMenu(false);
    state.setTitle('롤링 페이퍼');
    setView('hub');
    writeUrl((url) => ROUTE_PARAMS.forEach((name) => url.searchParams.delete(name)), mode);
    const request = ++requestRef.current;
    const failure = await loadPapers(queryClient).then(
      () => null,
      (error: unknown) => error,
    );
    if (request !== requestRef.current) return;
    if (failure) notify(readErrorMessage(failure));
  }

  return { view, gate, routedSearchRef, showGate, loadPaper, showHub };
}

export type PaperScreens = ReturnType<typeof usePaperScreens>;
