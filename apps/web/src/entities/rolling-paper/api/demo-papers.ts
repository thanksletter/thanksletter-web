import { readJSON, writeJSON } from '@/shared/lib/store';

import { type DemoNote, type Papers } from '../model/paper';
import { DEFAULT_PAPERS } from './default-papers';

const PAPER_KEY = 'thanksletter.demo.papers.v7';

function readAll() {
  return readJSON<Papers>(PAPER_KEY, () => structuredClone(DEFAULT_PAPERS));
}

function writeAll(papers: Papers) {
  writeJSON(PAPER_KEY, papers);
}

export const readPaper = (owner: string, year: number | string): DemoNote[] =>
  readAll()[owner]?.[year] ?? [];

export function savePaper(owner: string, year: number | string, notes: DemoNote[]) {
  const papers = readAll();
  papers[owner] = { ...papers[owner], [year]: notes };
  writeAll(papers);
}
