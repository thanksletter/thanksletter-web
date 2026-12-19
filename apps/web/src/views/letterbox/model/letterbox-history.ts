import { keepSiteMark } from '@/shared/lib/site-history';

import { findLetter, type HistoryEntry, isTab, selectionOf, type Tab } from './letterbox';

export function tabOf(entry: HistoryEntry, fallback: string | null): Tab {
  if (isTab(entry?.tab)) return entry.tab;
  return isTab(fallback) ? fallback : 'received';
}

export function restorable(entry: HistoryEntry) {
  const target = selectionOf(entry);
  return target &&
    (target.kind === 'received' || target.kind === 'sent'
      ? /^[1-9]\d*$/.test(target.code)
      : findLetter(target, []))
    ? target
    : null;
}

export function writeTab(tab: Tab) {
  const url = new URL(location.href);
  url.searchParams.set('tab', tab);
  history.replaceState(keepSiteMark({ tab }), '', url);
}
