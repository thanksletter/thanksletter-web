import { MINE, type StoredPaper } from '@/entities/rolling-paper';

export function sortPapers(papers: StoredPaper[], order: string[]) {
  const rank = new Map(order.map((key, index) => [key, index]));
  const position = (paper: StoredPaper, index: number) =>
    paper.key === MINE ? -1 : (rank.get(paper.key) ?? order.length + index);
  return papers
    .map((paper, index) => ({ paper, at: position(paper, index) }))
    .sort((a, b) => a.at - b.at)
    .map(({ paper }) => paper);
}

export function movePaper(keys: string[], from: string, to: string) {
  if (from === to || from === MINE || to === MINE) return keys;
  const next = keys.filter((key) => key !== from);
  const target = next.indexOf(to);
  if (target < 0) return keys;
  const after = keys.indexOf(from) < keys.indexOf(to);
  next.splice(after ? target + 1 : target, 0, from);
  return next;
}
