import { type PaperBg, readSeen, storedPaper } from '@/entities/rolling-paper';

import { blockedNames, type PaperEntry, paperList } from './paper-access';

export type HubCardData = {
  entry: PaperEntry;
  desc: string;
  meta: string;
  fresh: number;
  background: PaperBg;
  dots: { id: string; color: string }[];
};

export function hubCards(userName: string): HubCardData[] {
  const blocked = blockedNames();
  const seen = new Set(readSeen());
  return paperList().flatMap((entry) => {
    const stored = storedPaper(entry.key);
    if (!stored) return [];
    const notes = stored.notes.filter((note) => !(stored.owner && blocked.has(note.author)));
    return {
      entry,
      desc: stored.desc,
      meta: `포스트잇 ${notes.length}장`,
      fresh:
        stored.kind === 'mine'
          ? notes.filter((note) => !seen.has(note.id) && note.author !== userName).length
          : 0,
      background: stored.background,
      dots: notes.slice(0, 4).map((note) => ({ id: note.id, color: note.color })),
    };
  });
}
