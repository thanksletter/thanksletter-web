import { readBlocked } from '@/entities/friend';
import {
  isMineHidden,
  isSolo,
  myGroups,
  type RollingGroup,
  type RollingNote,
  THIS_YEAR,
} from '@/entities/rolling-paper';

import { ownerOf } from './owner-of';

export type PaperEntry = { key: string; year: number; name: string; group?: RollingGroup };

export type PaperAccess = {
  paper: RollingGroup | null;
  mine: boolean;
  group: RollingGroup | null;
  owner: boolean;
};

export const EMPTY_ACCESS: PaperAccess = { paper: null, mine: true, group: null, owner: true };

export function paperAccess(owner: string): PaperAccess {
  const paper = ownerOf(owner)?.group ?? null;
  const mine = owner === 'mine' || isSolo(paper);
  const group = paper && !isSolo(paper) ? paper : null;
  return { paper, mine, group, owner: mine || group?.owner === 'mine' };
}

export function paperList(): PaperEntry[] {
  const own = isMineHidden() ? [] : [{ key: 'mine', year: THIS_YEAR, name: '내 롤링 페이퍼' }];
  return own.concat(
    myGroups().map((group) => ({ key: group.id, year: THIS_YEAR, name: group.name, group })),
  );
}

export const blockedNames = () => new Set(readBlocked().map((person) => person.name));

export function visibleNotes(paper: RollingNote[], isOwner: boolean) {
  const blocked = blockedNames();
  return paper.filter((note) => !(isOwner && blocked.has(note.author)));
}

export function paperTitle(owner: string) {
  const target = ownerOf(owner);
  if (owner === 'mine') return '내 롤링 페이퍼';
  if (target?.group) return target.name;
  return `${target?.name ?? ''} 님의 롤링 페이퍼`;
}
