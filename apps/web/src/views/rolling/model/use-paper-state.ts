import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useReducer, useRef, useState } from 'react';

import {
  cachedPaper,
  DEFAULT_BG,
  MINE,
  paperListQuery,
  paperQuery,
  readPaperOrder,
  readSeen,
  type RollingNote,
  savePaperOrder,
  type StoredPaper,
} from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';
import { markNotesSeen } from '@/features/read-rolling-paper';

import { freshNoteIds } from './fresh-notes';
import { EMPTY_ACCESS, paperAccess, paperTitle, visibleNotes } from './paper-access';
import { sortPapers } from './paper-order';
import { useNoteSelection } from './use-note-selection';
import { usePaperOverlays } from './use-paper-overlays';

const NO_NOTES: RollingNote[] = [];
const NO_PAPERS: StoredPaper[] = [];

export function usePaperState(ready: boolean) {
  const queryClient = useQueryClient();
  const [owner, setOwner] = useState(MINE);
  const { data: stored = null } = useQuery({ ...paperQuery(owner), enabled: false });
  const { data: loaded = NO_PAPERS } = useQuery({ ...paperListQuery(), enabled: false });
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
  const notes = useMemo(
    () => (ready ? visibleNotes(paper, access.owner) : []),
    [ready, paper, access.owner],
  );
  const userName = ready ? readUser().name : '';

  function syncNotes(key: string) {
    if (ownerRef.current !== key) return;
    const current = cachedPaper(queryClient, key);
    if (current) syncOverlays(visibleNotes(current.notes, current.owner));
  }

  function reorderPapers(keys: string[]) {
    setOrder(keys);
    savePaperOrder(keys);
  }

  function openPaper(key: string) {
    ownerRef.current = key;
    const opened = cachedPaper(queryClient, key);
    const nextAccess = paperAccess(opened);
    const visible = visibleNotes(opened?.notes ?? NO_NOTES, nextAccess.owner);
    const seen = new Set(readSeen());
    const name = readUser().name;
    loadId.current += 1;
    setOwner(key);
    setFresh(freshNoteIds(visible, nextAccess.mine, seen, name));
    if (nextAccess.mine) markNotesSeen(visible.map((note) => note.id));
    setTitle(paperTitle(opened));
    syncOverlays(visible);
    setFitToken((token) => token + 1);
    refresh();
  }

  return {
    owner,
    stored,
    papers,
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
    requestFit: () => setFitToken((token) => token + 1),
    loadId,
    refresh,
    syncNotes,
    openPaper,
    reorderPapers,
  };
}

export type PaperState = ReturnType<typeof usePaperState>;
