import { type PaperBg, readSeen, type StoredPaper } from '@/entities/rolling-paper';

import { blockedNames, type PaperEntry, paperList } from './paper-access';

export type HubCardData = {
  entry: PaperEntry;
  made: boolean;
  desc: string;
  meta: string;
  fresh: number;
  background: PaperBg;
  dots: { id: string; color: string }[];
};

export function hubCards(papers: StoredPaper[], userName: string): HubCardData[] {
  const blocked = blockedNames();
  const seen = new Set(readSeen());
  const entries = paperList(papers);
  return papers.flatMap((stored, index) => {
    const entry = entries[index];
    if (!entry) return [];
    const notes = stored.notes.filter((note) => !(stored.owner && blocked.has(note.author)));
    return {
      entry,
      made: stored.owner,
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

export type HubTabKey = 'made' | 'joined';

export type HubTab = { key: HubTabKey; title: string; cards: HubCardData[]; fresh: number };

export function hubTabs(cards: HubCardData[]): HubTab[] {
  const tab = (key: HubTabKey, title: string, made: boolean): HubTab => {
    const picked = cards.filter((card) => card.made === made);
    return { key, title, cards: picked, fresh: picked.reduce((sum, card) => sum + card.fresh, 0) };
  };
  return [tab('made', '내가 만든', true), tab('joined', '참여한', false)];
}
