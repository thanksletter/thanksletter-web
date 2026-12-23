import type { PaperPaint, PaperPattern } from '@/entities/rolling-paper';

export { NOTE_DEFAULT_HEIGHT, NOTE_WIDTH } from '@/entities/rolling-paper';

export const NOTE_HEIGHT = 200;
export const TAP_DISTANCE = 6;
export const ZOOM_STEP = 1.25;
export const COACH_KEY = 'thanksletter.demo.paper-coach';
export const SHARE_PROMPT_KEY = 'thanksletter.demo.paper-share';
export const WELCOME_KEY = 'thanksletter.demo.paper-welcome';
export const EDITOR_BAR_SPACE = 108;
export const EDITOR_MARGIN = 12;
export const SNAP_DEGREES = 15;
export const CURSOR_OFFSET = 6;
export const MOBILE_MIN_FIT = 0.45;
export const NOTICE_MS = 2400;
export const MIN_WIDTH = 160;
export const MAX_WIDTH = 560;
export const MIN_HEIGHT = 120;
export const MAX_HEIGHT = 560;
export const TEXT_LIMIT = 300;

export const PATTERN_OPTIONS: { pattern: PaperPattern; label: string }[] = [
  { pattern: 'dots', label: '점' },
  { pattern: 'grid', label: '모눈' },
  { pattern: 'lined', label: '줄노트' },
  { pattern: 'plain', label: '민무늬' },
  { pattern: 'hanji', label: '한지' },
  { pattern: 'watercolor', label: '수채화지' },
  { pattern: 'kraft', label: '크라프트' },
  { pattern: 'fabric', label: '천' },
];

export const PAINT_OPTIONS: { paint: PaperPaint; label: string }[] = [
  { paint: 'cream', label: '크림' },
  { paint: 'white', label: '화이트' },
  { paint: 'blush', label: '벚꽃' },
  { paint: 'peach', label: '살구' },
  { paint: 'lemon', label: '레몬' },
  { paint: 'mint', label: '민트' },
  { paint: 'sky', label: '하늘' },
  { paint: 'lavender', label: '라벤더' },
  { paint: 'sunset', label: '노을' },
  { paint: 'dawn', label: '새벽' },
];

export const NOTE_COLORS = [
  { color: 'yellow', label: '노랑' },
  { color: 'pink', label: '분홍' },
  { color: 'blue', label: '파랑' },
  { color: 'green', label: '초록' },
  { color: 'purple', label: '보라' },
  { color: 'white', label: '하양' },
] as const;

export const NOTE_STYLES = [
  { style: 'note', label: '포스트잇' },
  { style: 'text', label: '글씨만' },
] as const;

export const NOTE_SIZES = [
  { size: 's', label: '작게' },
  { size: 'm', label: '보통' },
  { size: 'l', label: '크게' },
] as const;

export type NoteStyle = (typeof NOTE_STYLES)[number]['style'];

export type NoteSize = (typeof NOTE_SIZES)[number]['size'];
