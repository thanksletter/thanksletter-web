import { readBlocked } from '@/entities/friend';
import {
  groupOf,
  type ListedPaper,
  MINE,
  type RollingGroup,
  type RollingNote,
  type StoredPaper,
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

export function paperAccess(stored: StoredPaper | null): PaperAccess {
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

export const paperList = (papers: ListedPaper[]): PaperEntry[] =>
  papers.map((paper) => ({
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

export function paperTitle(stored: StoredPaper | null) {
  if (!stored) return '';
  return stored.key === MINE ? '내 롤링 페이퍼' : stored.name;
}
