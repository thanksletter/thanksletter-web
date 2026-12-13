import { readJSON, writeJSON } from '@/shared/lib/store';

import {
  DEFAULT_BG,
  PAPER_PAINTS,
  PAPER_PATTERNS,
  type PaperBg,
  type PaperPaint,
  type PaperPattern,
} from '../model/paper';

const BG_KEY = 'thanksletter.demo.paper-bg';

const isPaint = (value: unknown): value is PaperPaint =>
  (PAPER_PAINTS as readonly unknown[]).includes(value);

const isPattern = (value: unknown): value is PaperPattern =>
  (PAPER_PATTERNS as readonly unknown[]).includes(value);

function readBgs() {
  return readJSON<Record<string, unknown>>(BG_KEY, () => ({}));
}

function toBg(value: unknown): PaperBg {
  if (value && typeof value === 'object') {
    const saved = value as Partial<Record<keyof PaperBg, unknown>>;
    return {
      paint: isPaint(saved.paint) ? saved.paint : DEFAULT_BG.paint,
      pattern: isPattern(saved.pattern) ? saved.pattern : DEFAULT_BG.pattern,
    };
  }
  if (value === 'grid' || value === 'lined') return { paint: 'white', pattern: value };
  if (isPaint(value)) return { paint: value, pattern: 'dots' };
  return { ...DEFAULT_BG };
}

export function paperBg(key: string) {
  return toBg(readBgs()[key]);
}

export function savePaperBg(key: string, background: PaperBg) {
  writeJSON(BG_KEY, { ...readBgs(), [key]: background });
}
