import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useRef, useState } from 'react';

import { toneOf } from '@/entities/friend';
import {
  cachedPaper,
  fetchSharePreview,
  forgetPaper,
  joinSharedPaper,
  linkKey,
  linkTokenOf,
  loadPaper as loadStoredPaper,
  loadPapers,
  type PaperOwner,
  refreshPaper,
  type SharePreviewResponse,
  type StoredPaper,
} from '@/entities/rolling-paper';
import { isSignedIn } from '@/entities/user';
import { befriendPaperOwner } from '@/features/befriend-paper-owner';

import { isTemporary } from './paper-error';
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
  notify: (text: string, detail?: string) => void;
};

export function usePaperScreens({ state, editor, menus, notify }: ScreenDeps) {
  const queryClient = useQueryClient();
  const [view, setView] = useState<PaperView>('paper');
  const [gate, setGate] = useState<GateState | null>(null);
  const routedSearchRef = useRef<string | null>(null);
  const requestRef = useRef(0);
  const loadingRef = useRef<number | null>(null);
  const recheckedRef = useRef(new Set<string>());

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

  function showFailedGate(key: string, mode: UrlMode) {
    showGate('failed');
    setGate({ kind: 'failed', owner: null, retry: { key, mode } });
  }

  async function findJoinPreview(key: string) {
    const shareToken = linkTokenOf(key);
    if (!shareToken) return null;
    const preview = await fetchSharePreview(shareToken);
    return !preview.member ? { shareToken, preview } : null;
  }

  async function loadPaper(key: string, mode: UrlMode = 'replace') {
    editor.close();
    state.select(null);
    const request = ++requestRef.current;
    const cached = cachedPaper(queryClient, key);
    if (cached) {
      showPaper(cached, mode);
      befriendOwner(key, cached, request);
      await updateShownPaper(key, cached.key, request);
      return;
    }
    loadingRef.current = request;
    let failed = false;
    const checkFailure = (error: unknown) => {
      failed = isTemporary(error);
      return null;
    };
    const loaded = await loadStoredPaper(queryClient, key).catch(checkFailure);
    if (request !== requestRef.current) return;
    if (!loaded) {
      const joinable = failed ? null : await findJoinPreview(key).catch(checkFailure);
      if (request !== requestRef.current) return;
      if (failed) showFailedGate(key, mode);
      else if (joinable) showJoinGate(joinable.shareToken, joinable.preview);
      else showGate('invalid');
      return;
    }
    loadingRef.current = null;
    showPaper(loaded, mode);
    befriendOwner(key, loaded, request);
  }

  function befriendOwner(key: string, paper: StoredPaper, request: number, joined = '') {
    const shareToken = linkTokenOf(key);
    if (!shareToken || paper.owner || !isSignedIn()) return;
    void befriendPaperOwner(queryClient, shareToken).then((result) => {
      if (request !== requestRef.current) return;
      if (result.kind === 'added') {
        if (joined) notify(joined, result.message);
        else notify(result.message);
      }
      if (result.kind !== 'unavailable' || recheckedRef.current.has(key)) return;
      recheckedRef.current.add(key);
      void updateShownPaper(key, paper.key, request);
    });
  }

  async function updateShownPaper(key: string, shownKey: string, request: number) {
    let failure: unknown = null;
    const updated = await refreshPaper(queryClient, key).catch((error: unknown) => {
      failure = error;
      return null;
    });
    const unavailable = !updated && !(failure && isTemporary(failure));
    if (unavailable) [key, shownKey].forEach((name) => forgetPaper(queryClient, name));
    if (request !== requestRef.current) return;
    if (updated) state.updatePaper(updated.key);
    else if (unavailable) await loadPaper(key);
    else notify(readErrorMessage(failure));
  }

  function showPaper(loaded: StoredPaper, mode: UrlMode) {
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
      const joinedText = `${target.title}에 참여했어요.`;
      notify(joinedText);
      const joinRequest = requestRef.current + 1;
      await loadPaper(paperId);
      const joined = cachedPaper(queryClient, paperId);
      if (joined && joinRequest === requestRef.current) {
        befriendOwner(linkKey(target.shareToken), joined, joinRequest, joinedText);
      }
    } catch (error) {
      setGate((current) =>
        current?.join === target ? { ...current, error: readErrorMessage(error) } : current,
      );
    }
  }

  function closePaper(keys: string[]) {
    const draft = editor.session ? editor.text.trim() : '';
    keys.forEach((key) => forgetPaper(queryClient, key));
    if (!state.isShown(keys[0]) || loadingRef.current === requestRef.current) return;
    showGate('removed');
    setGate({ kind: 'removed', owner: null, draft });
    menus.closeAll();
    state.setTitle(null);
  }

  async function retryPaper() {
    const target = gate?.retry;
    if (target) await loadPaper(target.key, target.mode);
  }

  return {
    view,
    gate,
    routedSearchRef,
    showGate,
    loadPaper,
    showHub,
    joinPaper,
    closePaper,
    retryPaper,
  };
}

export type PaperScreens = ReturnType<typeof usePaperScreens>;
