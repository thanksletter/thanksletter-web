import { keepSiteMark } from '@/shared/lib/site-history';

export type UrlMode = 'push' | 'replace' | 'none';

export const ROUTE_PARAMS = ['of', 'year', 'link', 'join'];

export const normalizeSearch = (search: string) => new URLSearchParams(search).toString();

export function writeHistory(change: (url: URL) => void, mode: UrlMode) {
  const url = new URL(location.href);
  change(url);
  const entry = history.state as Record<string, unknown> | null;
  if (mode === 'push') history.pushState(keepSiteMark({ inPage: true }), '', url);
  if (mode === 'replace')
    history.replaceState({ ...entry, inPage: Boolean(entry?.inPage) }, '', url);
}
