import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useReducer, useRef, useState } from 'react';

import {
  cachedPaper,
  DEFAULT_BG,
  type ListedPaper,
  MINE,
  paperListQuery,
  paperQuery,
  readSeen,
  type RollingNote,
} from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';
import { markNotesSeen } from '@/features/read-rolling-paper';

import { freshNoteIds } from './fresh-notes';
import { EMPTY_ACCESS, paperAccess, paperTitle, visibleNotes } from './paper-access';
import { useNoteSelection } from './use-note-selection';
import { usePaperOverlays } from './use-paper-overlays';

const NO_NOTES: RollingNote[] = [];
const NO_PAPERS: ListedPaper[] = [];

export function usePaperState(ready: boolean) {
  const queryClient = useQueryClient();
  const [owner, setOwner] = useState(MINE);
  const { data: stored = null } = useQuery({ ...paperQuery(owner), enabled: false });
  const list = useQuery({ ...paperListQuery(), enabled: false });
  const papers = list.data ?? NO_PAPERS;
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

  function updatePaper(key: string) {
    if (ownerRef.current !== key) return;
    const updated = cachedPaper(queryClient, key);
    const { owner: owned, mine } = paperAccess(updated);
    const visible = visibleNotes(updated?.notes ?? NO_NOTES, owned);
    const added = freshNoteIds(visible, mine, new Set(readSeen()), readUser().name);
    if (added.size > 0) setFresh((current) => new Set([...current, ...added]));
    if (mine) markNotesSeen(visible.map((note) => note.id));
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
    syncNotes,
    openPaper,
    updatePaper,
  };
}

export type PaperState = ReturnType<typeof usePaperState>;
