export const PAPER_PAINTS = [
  'cream',
  'white',
  'blush',
  'peach',
  'lemon',
  'mint',
  'sky',
  'lavender',
  'sunset',
  'dawn',
] as const;
export const PAPER_TEXTURES = ['hanji', 'watercolor', 'kraft', 'fabric'] as const;
export const PAPER_PATTERNS = ['dots', 'grid', 'lined', 'plain', ...PAPER_TEXTURES] as const;

export type PaperPaint = (typeof PAPER_PAINTS)[number];

export type PaperTexture = (typeof PAPER_TEXTURES)[number];

export type PaperPattern = (typeof PAPER_PATTERNS)[number];

export type PaperBg = { paint: PaperPaint; pattern: PaperPattern };

export type RollingNote = {
  id: string;
  author: string;
  authorUserSeq: number | null;
  mine: boolean;
  x: number;
  y: number;
  color: string;
  tilt: number;
  text: string;
  style?: string;
  size?: string;
  width?: number;
  height?: number;
};

export type DemoNote = Omit<RollingNote, 'authorUserSeq' | 'mine'>;

export type Papers = Record<string, Record<string, DemoNote[]>>;

export const THIS_YEAR = 2026;

export const NOTE_WIDTH = 220;

export const NOTE_DEFAULT_HEIGHT = 140;

export const PAPER_SIZE = { width: 20000, height: 14000 };

export const DEFAULT_BG: PaperBg = { paint: 'sky', pattern: 'dots' };
