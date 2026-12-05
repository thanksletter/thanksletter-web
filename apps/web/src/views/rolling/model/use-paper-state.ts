import { useMemo, useReducer, useRef, useState } from 'react';

import {
  DEFAULT_BG,
  type PaperBg,
  paperBg,
  readPaper,
  readSeen,
  type RollingNote,
  THIS_YEAR,
} from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';
import { markNotesSeen } from '@/features/read-rolling-paper';

import { freshNoteIds } from './fresh-notes';
import { EMPTY_ACCESS, paperAccess, paperTitle, visibleNotes } from './paper-access';
import { useNoteSelection } from './use-note-selection';
import { usePaperOverlays } from './use-paper-overlays';

export function usePaperState(ready: boolean) {
  const [owner, setOwner] = useState('mine');
  const [paper, setPaper] = useState<RollingNote[]>([]);
  const [background, setBackground] = useState<PaperBg>(DEFAULT_BG);
  const selection = useNoteSelection();
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [title, setTitle] = useState<string | null>(null);
  const overlays = usePaperOverlays();
  const [fitToken, setFitToken] = useState(0);
  const [revision, refresh] = useReducer((value: number) => value + 1, 0);
  const loadId = useRef(0);
  const { syncOverlays } = overlays;

  const access = useMemo(
    () => (ready && revision >= 0 ? paperAccess(owner) : EMPTY_ACCESS),
    [ready, owner, revision],
  );
  const notes = useMemo(
    () => (ready ? visibleNotes(paper, access.owner) : []),
    [ready, paper, access.owner],
  );
  const userName = ready ? readUser().name : '';

  function update(next: RollingNote[]) {
    setPaper(next);
  }

  function commit(next: RollingNote[]) {
    update(next);
    syncOverlays(visibleNotes(next, paperAccess(owner).owner));
  }

  function openPaper(key: string) {
    const nextAccess = paperAccess(key);
    const raw = readPaper(key, THIS_YEAR);
    const visible = visibleNotes(raw, nextAccess.owner);
    const seen = new Set(readSeen());
    const name = readUser().name;
    loadId.current += 1;
    setOwner(key);
    setBackground(paperBg(key));
    setPaper(raw);
    setFresh(freshNoteIds(visible, nextAccess.mine, seen, name));
    if (nextAccess.mine) markNotesSeen(visible.map((note) => note.id));
    setTitle(paperTitle(key));
    syncOverlays(visible);
    setFitToken((token) => token + 1);
    refresh();
  }

  return {
    owner,
    paper,
    notes,
    access,
    userName,
    background,
    setBackground,
    ...selection,
    fresh,
    title,
    setTitle,
    ...overlays,
    fitToken,
    requestFit: () => setFitToken((token) => token + 1),
    loadId,
    refresh,
    update,
    commit,
    openPaper,
  };
}

export type PaperState = ReturnType<typeof usePaperState>;
