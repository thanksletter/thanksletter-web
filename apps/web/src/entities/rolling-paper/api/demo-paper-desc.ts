import { readJSON, writeJSON } from '@/shared/lib/store';

const DESC_KEY = 'thanksletter.demo.paper-desc';

export function paperDesc(key: string) {
  return readJSON<Record<string, string>>(DESC_KEY, () => ({}))[key] ?? '';
}

export function savePaperDesc(key: string, text: string) {
  const saved = readJSON<Record<string, string>>(DESC_KEY, () => ({}));
  if (text) saved[key] = text;
  else delete saved[key];
  writeJSON(DESC_KEY, saved);
}
