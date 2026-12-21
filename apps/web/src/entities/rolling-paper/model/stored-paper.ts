import type { RollingGroup } from './group';
import type { PaperBg, RollingNote } from './paper';
import {
  type PaperDetailResponse,
  type PaperSummaryResponse,
  toBackground,
  toNote,
} from './server-paper';

export const MINE = 'mine';

const LINK_PREFIX = 'link:';
const NAMELESS_TITLE = '탈퇴한 사용자의 롤링 페이퍼';

export type PaperKind = 'mine' | 'group' | 'shared';

type PaperInfo = {
  key: string;
  paperId: string;
  kind: PaperKind;
  name: string;
  desc: string;
  background: PaperBg;
  owner: boolean;
};

export type StoredPaper = PaperInfo & {
  linkToken: string | null;
  shareToken: string | null;
  notes: RollingNote[];
};

export type ListedPaper = PaperInfo & {
  notes: Pick<RollingNote, 'id' | 'author' | 'mine' | 'color'>[];
};

type PaperInfoResponse = Omit<PaperDetailResponse, 'shareToken' | 'postIts'>;

const SHARE_TOKEN = /^[A-Za-z0-9]{32}/;

export const shareTokenFrom = (raw: string) => SHARE_TOKEN.exec(raw.trim())?.[0] ?? raw;

export const linkKey = (shareToken: string) => `${LINK_PREFIX}${shareToken}`;

export const linkTokenOf = (key: string) =>
  key.startsWith(LINK_PREFIX) ? key.slice(LINK_PREFIX.length) : null;

const keyOf = (detail: PaperInfoResponse, linkToken: string | null) => {
  if (detail.paperType === 'PERSONAL' && detail.owner) return MINE;
  if (detail.paperType === 'GROUP') return detail.rollingPaperId;
  return linkToken ? linkKey(linkToken) : detail.rollingPaperId;
};

function nameOf({ paperType, owner, ownerNickname, title }: PaperInfoResponse) {
  if (paperType === 'GROUP' || owner) return title;
  return ownerNickname ? `${ownerNickname} 님의 롤링 페이퍼` : NAMELESS_TITLE;
}

const infoOf = (detail: PaperInfoResponse, key: string): PaperInfo => ({
  key,
  paperId: detail.rollingPaperId,
  kind: key === MINE ? 'mine' : detail.paperType === 'GROUP' ? 'group' : 'shared',
  name: nameOf(detail),
  desc: detail.description ?? '',
  background: toBackground(detail.backgroundColor, detail.backgroundPattern),
  owner: detail.owner,
});

export function toStoredPaper(
  detail: PaperDetailResponse,
  linkToken: string | null = null,
): StoredPaper {
  const key = keyOf(detail, linkToken);
  return {
    ...infoOf(detail, key),
    linkToken: linkTokenOf(key) ? linkToken : null,
    shareToken: detail.shareToken,
    notes: detail.postIts.map(toNote),
  };
}

export const toListedPaper = (summary: PaperSummaryResponse): ListedPaper => ({
  ...infoOf(summary, keyOf(summary, null)),
  notes: summary.postIts.map((postIt) => ({
    id: postIt.postItId,
    author: postIt.authorName,
    mine: postIt.mine,
    color: postIt.colorCode.toLowerCase(),
  })),
});

export const groupOf = (paper: PaperInfo): RollingGroup => ({
  id: paper.paperId,
  name: paper.name,
  owner: paper.owner ? MINE : '',
  members: [MINE],
  kind: paper.kind === 'group' ? 'group' : 'solo',
});

export const replaceNote = (next: RollingNote) => (notes: RollingNote[]) =>
  notes.map((note) => (note.id === next.id ? next : note));
