import type { RollingGroup } from './group';
import type { PaperBg, RollingNote } from './paper';
import { type PaperDetailResponse, toBackground, toNote } from './server-paper';

export const MINE = 'mine';

const LINK_PREFIX = 'link:';

export type PaperKind = 'mine' | 'group' | 'shared';

export type StoredPaper = {
  key: string;
  paperId: string;
  linkToken: string | null;
  shareToken: string | null;
  kind: PaperKind;
  name: string;
  desc: string;
  background: PaperBg;
  owner: boolean;
  notes: RollingNote[];
};

export const linkKey = (shareToken: string) => `${LINK_PREFIX}${shareToken}`;

export const linkTokenOf = (key: string) =>
  key.startsWith(LINK_PREFIX) ? key.slice(LINK_PREFIX.length) : null;

const keyOf = (detail: PaperDetailResponse, linkToken: string | null) => {
  if (detail.paperType === 'PERSONAL' && detail.owner) return MINE;
  if (detail.paperType === 'GROUP') return detail.rollingPaperId;
  return linkToken ? linkKey(linkToken) : detail.rollingPaperId;
};

const nameOf = (detail: PaperDetailResponse) =>
  detail.paperType === 'PERSONAL' && !detail.owner && detail.ownerNickname
    ? `${detail.ownerNickname} 님의 롤링 페이퍼`
    : detail.title;

export function toStoredPaper(
  detail: PaperDetailResponse,
  linkToken: string | null = null,
): StoredPaper {
  const key = keyOf(detail, linkToken);
  return {
    key,
    paperId: detail.rollingPaperId,
    linkToken: linkTokenOf(key) ? linkToken : null,
    shareToken: detail.shareToken,
    kind: key === MINE ? 'mine' : detail.paperType === 'GROUP' ? 'group' : 'shared',
    name: nameOf(detail),
    desc: detail.description ?? '',
    background: toBackground(detail.backgroundColor, detail.backgroundPattern),
    owner: detail.owner,
    notes: detail.postIts.map(toNote),
  };
}

export const groupOf = (paper: StoredPaper): RollingGroup => ({
  id: paper.paperId,
  name: paper.name,
  owner: paper.owner ? MINE : '',
  members: [MINE],
  kind: paper.kind === 'group' ? 'group' : 'solo',
});

export const replaceNote = (next: RollingNote) => (notes: RollingNote[]) =>
  notes.map((note) => (note.id === next.id ? next : note));
