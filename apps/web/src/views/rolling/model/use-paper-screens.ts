import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useRef, useState } from 'react';

import { toneOf } from '@/entities/friend';
import {
  fetchSharePreview,
  joinSharedPaper,
  linkKey,
  linkTokenOf,
  loadPaper as loadStoredPaper,
  loadPapers,
  type PaperOwner,
  type SharePreviewResponse,
} from '@/entities/rolling-paper';
import { isSignedIn } from '@/entities/user';

import { type GateKind, type GateState, readFlag, visitFlagKey, writeFlag } from './paper-texts';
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

  function showJoinGate(shareToken: string, preview: SharePreviewResponse) {
    requestRef.current += 1;
    editor.close();
    state.select(null);
    setGate({
      kind: 'join',
      owner: {
        key: linkKey(shareToken),
        name: preview.ownerNickname,
        tone: toneOf(preview.ownerUserSeq),
      },
      join: {
        shareToken,
        title: preview.title,
        memberCount: preview.memberCount,
        passwordRequired: preview.passwordRequired,
      },
    });
  }

  async function findJoinPreview(key: string) {
    const shareToken = linkTokenOf(key);
    if (!shareToken) return null;
    const preview = await fetchSharePreview(shareToken).catch(() => null);
    return preview && !preview.member ? { shareToken, preview } : null;
  }

  async function loadPaper(key: string, mode: UrlMode = 'replace') {
    editor.close();
    state.select(null);
    const request = ++requestRef.current;
    const loaded = await loadStoredPaper(queryClient, key).catch(() => null);
    if (request !== requestRef.current) return;
    if (!loaded) {
      const joinable = await findJoinPreview(key);
      if (request !== requestRef.current) return;
      if (joinable) showJoinGate(joinable.shareToken, joinable.preview);
      else showGate('invalid');
      return;
    }
    const askVisit =
      loaded.kind === 'shared' && isSignedIn() && !readFlag(visitFlagKey(loaded.paperId));
    setGate(
      askVisit
        ? {
            kind: 'join',
            owner: null,
            join: {
              visitPaperId: loaded.paperId,
              shareToken: loaded.linkToken ?? '',
              title: loaded.name,
              memberCount: 0,
              passwordRequired: false,
            },
          }
        : null,
    );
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

  async function joinPaper(password: string) {
    const target = gate?.join;
    if (!target) return;
    if (target.visitPaperId) {
      writeFlag(visitFlagKey(target.visitPaperId));
      setGate(null);
      notify(`${target.title}에 참여했어요.`);
      return;
    }
    try {
      const paperId = await joinSharedPaper(
        target.shareToken,
        target.passwordRequired ? password : null,
      );
      void loadPapers(queryClient).catch(() => null);
      notify(`${target.title}에 참여했어요.`);
      await loadPaper(paperId);
    } catch (error) {
      notify(readErrorMessage(error));
    }
  }

  return { view, gate, routedSearchRef, showGate, loadPaper, showHub, joinPaper };
}

export type PaperScreens = ReturnType<typeof usePaperScreens>;
