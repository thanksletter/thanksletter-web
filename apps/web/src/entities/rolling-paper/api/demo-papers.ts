import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Papers, type RollingNote } from '../model/paper';
import { DEFAULT_PAPERS } from './default-papers';

const PAPER_KEY = 'thanksletter.demo.papers.v7';

function readAll() {
  return readJSON<Papers>(PAPER_KEY, () => structuredClone(DEFAULT_PAPERS));
}

function writeAll(papers: Papers) {
  writeJSON(PAPER_KEY, papers);
}

export const readPaper = (owner: string, year: number | string): RollingNote[] =>
  readAll()[owner]?.[year] ?? [];

export function savePaper(owner: string, year: number | string, notes: RollingNote[]) {
  const papers = readAll();
  papers[owner] = { ...papers[owner], [year]: notes };
  writeAll(papers);
}
