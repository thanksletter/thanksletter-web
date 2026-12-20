import type { ShareKind } from '@/shared/api/share-preview';

export const SHARE_IMAGE_CACHE_CONTROL = 'public, max-age=300, s-maxage=3600';

export const SHARE_FALLBACK_CACHE_CONTROL = 'public, max-age=60';

const AVATAR_TIMEOUT_MS = 2000;

const AVATAR_MAX_BYTES = 3 * 1024 * 1024;

const AVATAR_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif']);

const SHARE_LABELS: Record<ShareKind, string> = {
  'friend-invite': '친구 초대',
  'rolling-paper': '롤링 페이퍼',
  'guest-note': '감사 편지',
};

export function shareHeadline(kind: ShareKind, nickname: string): [string, string] {
  switch (kind) {
    case 'friend-invite':
      return [`${nickname}님이`, '친구 초대를 보냈어요'];
    case 'rolling-paper':
      return [`${nickname}님의 롤링 페이퍼에`, '마음을 남겨 주세요'];
    case 'guest-note':
      return [`${nickname}님이`, '감사 편지를 보냈어요'];
  }
}

const HEADLINE_WIDTH = 620;

const HEADLINE_MAX_SIZE = 58;

const HEADLINE_MIN_SIZE = 34;

const NARROW_CHARACTER = /[\u0021-\u024f]/;

function textWidth(word: string): number {
  return Array.from(word).reduce(
    (width, character) => width + (NARROW_CHARACTER.test(character) ? 0.6 : 1),
    0,
  );
}

export function headlineFontSize(lines: readonly string[]): number {
  const words = lines.flatMap((line) => line.split(' '));
  const longest = Math.max(1, ...words.map(textWidth));
  const size = Math.floor(HEADLINE_WIDTH / longest);
  return Math.min(HEADLINE_MAX_SIZE, Math.max(HEADLINE_MIN_SIZE, size));
}

export function shareLabel(kind: ShareKind): string {
  return SHARE_LABELS[kind];
}

export function avatarInitial(nickname: string): string {
  const [first = ''] = Array.from(nickname.trim());
  return first.toUpperCase();
}

function secureUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol === 'http:') url.protocol = 'https:';
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

export async function loadAvatarDataUrl(
  value: string | null,
  timeoutMs: number = AVATAR_TIMEOUT_MS,
): Promise<string | null> {
  const url = value ? secureUrl(value) : null;
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    const type = response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? '';
    if (!response.ok || !AVATAR_TYPES.has(type)) return null;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > AVATAR_MAX_BYTES) return null;
    return `data:${type};base64,${Buffer.from(bytes).toString('base64')}`;
  } catch {
    return null;
  }
}
