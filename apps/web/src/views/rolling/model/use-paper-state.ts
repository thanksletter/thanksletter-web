import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useReducer, useRef, useState } from 'react';

import {
  cachedPaper,
  DEFAULT_BG,
  type ListedPaper,
  MINE,
  paperListQuery,
  paperQuery,
  readPaperOrder,
  readSeen,
  type RollingNote,
  savePaperOrder,
} from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';
import { markNotesSeen } from '@/features/read-rolling-paper';

import { freshNoteIds } from './fresh-notes';
import { EMPTY_ACCESS, paperAccess, paperTitle } from './paper-access';
import { mergeOrder, sortPapers } from './paper-order';
import { useNoteSelection } from './use-note-selection';
import { usePaperOverlays } from './use-paper-overlays';

const NO_NOTES: RollingNote[] = [];
const NO_PAPERS: ListedPaper[] = [];

export function usePaperState(ready: boolean) {
  const queryClient = useQueryClient();
  const [owner, setOwner] = useState(MINE);
  const { data: stored = null } = useQuery({ ...paperQuery(owner), enabled: false });
  const list = useQuery({ ...paperListQuery(), enabled: false });
  const loaded = list.data ?? NO_PAPERS;
  const [order, setOrder] = useState<string[] | null>(null);
  const papers = useMemo(
    () => (ready ? sortPapers(loaded, order ?? readPaperOrder()) : loaded),
    [ready, loaded, order],
  );
  const selection = useNoteSelection();
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [title, setTitle] = useState<string | null>(null);
  const overlays = usePaperOverlays();
  const [fitToken, setFitToken] = useState(0);
  const [refitToken, setRefitToken] = useState(0);
  const [revision, refresh] = useReducer((value: number) => value + 1, 0);
  const loadId = useRef(0);
  const ownerRef = useRef(MINE);
  const { syncOverlays } = overlays;
  const paper = stored?.notes ?? NO_NOTES;
  const background = stored?.background ?? DEFAULT_BG;

  const access = useMemo(
    () => (ready && revision >= 0 ? paperAccess(stored) : EMPTY_ACCESS),
    [ready, stored, revision],
  );
  const notes = ready ? paper : NO_NOTES;
  const userName = ready ? readUser().name : '';

  function markArrived(visible: RollingNote[], mine: boolean) {
    const added = freshNoteIds(visible, mine, new Set(readSeen()));
    if (added.size > 0) setFresh((current) => new Set([...current, ...added]));
    if (mine) markNotesSeen(visible.map((note) => note.id));
  }

  const isShown = (key: string) => ownerRef.current === key;

  function syncNotes(key: string) {
    if (ownerRef.current !== key) return;
    const current = cachedPaper(queryClient, key);
    if (!current) return;
    markArrived(current.notes, paperAccess(current).mine);
    syncOverlays(current.notes);
  }

  function reorderPapers(keys: string[]) {
    const next = mergeOrder(
      papers.map((item) => item.key),
      keys,
    );
    setOrder(next);
    savePaperOrder(next);
  }

  function openPaper(key: string) {
    ownerRef.current = key;
    const opened = cachedPaper(queryClient, key);
    const nextAccess = paperAccess(opened);
    const visible = opened?.notes ?? NO_NOTES;
    const seen = new Set(readSeen());
    loadId.current += 1;
    setOwner(key);
    setFresh(freshNoteIds(visible, nextAccess.mine, seen));
    if (nextAccess.mine) markNotesSeen(visible.map((note) => note.id));
    setTitle(paperTitle(opened));
    syncOverlays(visible);
    setFitToken((token) => token + 1);
    refresh();
  }

  function updatePaper(key: string) {
    if (ownerRef.current !== key) return;
    const updated = cachedPaper(queryClient, key);
    const { mine } = paperAccess(updated);
    const visible = updated?.notes ?? NO_NOTES;
    markArrived(visible, mine);
    setTitle(paperTitle(updated));
    syncOverlays(visible);
    setRefitToken((token) => token + 1);
  }

  return {
    owner,
    stored,
    papers,
    papersReady: list.data !== undefined,
    papersFailed: list.isError,
    paper,
    notes,
    access,
    userName,
    background,
    ...selection,
    fresh,
    title,
    setTitle,
    ...overlays,
    fitToken,
    refitToken,
    requestFit: () => setFitToken((token) => token + 1),
    loadId,
    refresh,
    isShown,
    syncNotes,
    openPaper,
    updatePaper,
    reorderPapers,
  };
}

export type PaperState = ReturnType<typeof usePaperState>;
