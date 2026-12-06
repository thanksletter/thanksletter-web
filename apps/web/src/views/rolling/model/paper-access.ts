import { readBlocked } from '@/entities/friend';
import {
  groupOf,
  listedPapers,
  MINE,
  type RollingGroup,
  type RollingNote,
  storedPaper,
  THIS_YEAR,
} from '@/entities/rolling-paper';

export type PaperEntry = { key: string; year: number; name: string; group?: RollingGroup };

export type PaperAccess = {
  paper: RollingGroup | null;
  mine: boolean;
  group: RollingGroup | null;
  owner: boolean;
  shareToken: string | null;
};

export const EMPTY_ACCESS: PaperAccess = {
  paper: null,
  mine: true,
  group: null,
  owner: true,
  shareToken: null,
};

export function paperAccess(key: string): PaperAccess {
  const stored = storedPaper(key);
  if (!stored) return EMPTY_ACCESS;
  const paper = groupOf(stored);
  const group = stored.kind === 'group' ? paper : null;
  return {
    paper: stored.kind === 'mine' ? null : paper,
    mine: stored.kind === 'mine',
    group,
    owner: stored.owner,
    shareToken: stored.shareToken,
  };
}

export const paperList = (): PaperEntry[] =>
  listedPapers().map((paper) => ({
    key: paper.key,
    year: THIS_YEAR,
    name: paper.kind === 'mine' ? '내 롤링 페이퍼' : paper.name,
    group: paper.kind === 'mine' ? undefined : groupOf(paper),
  }));

export const blockedNames = () => new Set(readBlocked().map((person) => person.name));

export function visibleNotes(paper: RollingNote[], isOwner: boolean) {
  const blocked = blockedNames();
  return paper.filter((note) => !(isOwner && blocked.has(note.author)));
}

export function paperTitle(key: string) {
  if (key === MINE) return '내 롤링 페이퍼';
  return storedPaper(key)?.name ?? '';
}
