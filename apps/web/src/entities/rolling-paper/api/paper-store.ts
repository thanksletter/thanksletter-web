import type { RollingGroup } from '../model/group';
import type { PaperBg, RollingNote } from '../model/paper';
import { type PaperDetailResponse, toBackground, toNote } from '../model/server-paper';
import { fetchPaper, fetchPaperList, fetchSharedPaper } from './rolling-paper-api';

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

const papers = new Map<string, StoredPaper>();
let listed: string[] = [];

const keyOf = (detail: PaperDetailResponse, linkToken: string | null) => {
  if (detail.paperType === 'PERSONAL' && detail.shareToken) return MINE;
  if (detail.paperType === 'GROUP') return detail.rollingPaperId;
  return `${LINK_PREFIX}${linkToken ?? detail.rollingPaperId}`;
};

function store(detail: PaperDetailResponse, linkToken: string | null = null) {
  const key = keyOf(detail, linkToken);
  const paper: StoredPaper = {
    key,
    paperId: detail.rollingPaperId,
    linkToken: key.startsWith(LINK_PREFIX) ? linkToken : null,
    shareToken: detail.shareToken,
    kind: key === MINE ? 'mine' : detail.paperType === 'GROUP' ? 'group' : 'shared',
    name: detail.title,
    desc: detail.description ?? '',
    background: toBackground(detail.backgroundColor, detail.backgroundPattern),
    owner: Boolean(detail.shareToken),
    notes: detail.postIts.map(toNote),
  };
  papers.set(key, paper);
  return paper;
}

export async function loadPaperList() {
  const summaries = await fetchPaperList();
  const details = await Promise.all(summaries.map((summary) => fetchPaper(summary.rollingPaperId)));
  listed = details.map((detail) => store(detail).key);
  return listedPapers();
}

export const linkKey = (shareToken: string) => `${LINK_PREFIX}${shareToken}`;

export async function loadPaper(key: string) {
  if (key.startsWith(LINK_PREFIX)) {
    const shareToken = key.slice(LINK_PREFIX.length);
    return store(await fetchSharedPaper(shareToken), shareToken);
  }
  if (key !== MINE) return store(await fetchPaper(key));
  if (!papers.has(MINE)) await loadPaperList();
  const mine = papers.get(MINE);
  return mine ? store(await fetchPaper(mine.paperId)) : null;
}

export const storedPaper = (key: string) => papers.get(key) ?? null;

export const listedPapers = () =>
  listed.map((key) => papers.get(key)).filter((paper): paper is StoredPaper => Boolean(paper));

export const hasMyPaper = () => listed.includes(MINE);

export function changePaper(key: string, change: Partial<StoredPaper>) {
  const paper = papers.get(key);
  if (paper) papers.set(key, { ...paper, ...change });
}

export function unlistPaper(key: string) {
  const index = listed.indexOf(key);
  if (index >= 0) listed = listed.filter((item) => item !== key);
  return index;
}

export function relistPaper(key: string, index: number) {
  if (listed.includes(key)) return;
  listed = [...listed.slice(0, index), key, ...listed.slice(index)];
}

export const groupOf = (paper: StoredPaper): RollingGroup => ({
  id: paper.paperId,
  name: paper.name,
  owner: paper.owner ? MINE : '',
  members: [MINE],
  kind: paper.kind === 'group' ? 'group' : 'solo',
});
