type HistoryEntry = { detail?: unknown; inPage?: boolean; fromSite?: boolean } | null;

const currentEntry = () => history.state as HistoryEntry;

export function inPageEntry() {
  const entry = currentEntry();
  return Boolean(entry?.detail || entry?.inPage);
}

export function cameFromSite() {
  if (currentEntry()?.fromSite) return true;
  try {
    return document.referrer !== '' && new URL(document.referrer).origin === location.origin;
  } catch {
    return false;
  }
}

export function markFromSite() {
  const entry = currentEntry();
  if (entry?.fromSite) return;
  history.replaceState({ ...entry, fromSite: true }, '', location.href);
}

export function keepSiteMark<T extends object>(state: T): T {
  return currentEntry()?.fromSite ? { ...state, fromSite: true } : state;
}
