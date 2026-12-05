import {
  isSolo,
  type PaperBg,
  paperBg,
  paperDesc,
  readPaper,
  readSeen,
} from '@/entities/rolling-paper';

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
  return paperList().map((entry) => {
    const owned = entry.key === 'mine' || entry.group?.owner === 'mine';
    const notes = readPaper(entry.key, entry.year).filter(
      (note) => !(owned && blocked.has(note.author)),
    );
    const receiving = entry.key === 'mine' || isSolo(entry.group);
    return {
      entry,
      desc: paperDesc(entry.key),
      meta:
        entry.group && !isSolo(entry.group)
          ? `멤버 ${entry.group.members.length}명 · 포스트잇 ${notes.length}장`
          : `포스트잇 ${notes.length}장`,
      fresh: receiving
        ? notes.filter((note) => !seen.has(note.id) && note.author !== userName).length
        : 0,
      background: paperBg(entry.key),
      dots: notes.slice(0, 4).map((note) => ({ id: note.id, color: note.color })),
    };
  });
}
