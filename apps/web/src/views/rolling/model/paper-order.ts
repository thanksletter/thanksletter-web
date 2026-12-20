import { type ListedPaper, MINE } from '@/entities/rolling-paper';

export function sortPapers(papers: ListedPaper[], order: string[]) {
  const rank = new Map(order.map((key, index) => [key, index]));
  const position = (paper: ListedPaper, index: number) =>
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

export function mergeOrder(all: string[], moved: string[]) {
  const targets = new Set(moved);
  const rest = [...moved];
  return all.map((key) => (targets.has(key) ? (rest.shift() ?? key) : key));
}
