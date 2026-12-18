import { type FriendAddView } from '@/entities/friend';
import {
  type Letter,
  type LetterCardData,
  type LetterPerson,
  type StatusBadge,
} from '@/entities/letter';

import { type DraftItem, type Selection } from './letterbox';
import { draftView } from './reader-view-draft';
import { receivedView } from './reader-view-received';
import { sentView } from './reader-view-sent';

export type ReaderAction = 'reply' | 'copy' | 'stop' | 'reopen' | 'continue';

export type ReaderAlert = { text: string; kind: 'info' | 'error' };

export type LetterMenuState = { block: boolean; report: boolean };

export type ReaderView = {
  code: string;
  person: LetterPerson;
  suffix: string;
  meta: string;
  badge: StatusBadge | null;
  friend: FriendAddView | null;
  menu: LetterMenuState | null;
  alert: ReaderAlert | null;
  note: string;
  card: LetterCardData;
  actions: ReaderAction[];
};

export type ViewInput = {
  current: Letter | DraftItem | null;
  selection: Selection | null;
  alert: ReaderAlert | null;
  reported: string[];
  userName: string;
};

export function buildReaderView(input: ViewInput): ReaderView | null {
  const { current, selection } = input;
  if (!current || !selection) return null;
  if (selection.kind === 'draft') return draftView(current as DraftItem, input);
  if (selection.kind === 'sent') return sentView(current as Letter, input);
  return receivedView(current as Letter, input);
}
