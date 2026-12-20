import {
  type Letter,
  type LetterCardData,
  type LetterPerson,
  type StatusBadge,
} from '@/entities/letter';

import { type Selection } from './letterbox';
import { receivedView } from './reader-view-received';
import { sentView } from './reader-view-sent';

export type ReaderAction = 'reply';

export type ReaderAlert = { text: string; kind: 'info' | 'error' };

export type LetterMenuState = { report: boolean };

export type ReaderView = {
  code: string;
  person: LetterPerson;
  suffix: string;
  meta: string;
  badge: StatusBadge | null;
  menu: LetterMenuState | null;
  alert: ReaderAlert | null;
  note: string;
  actions: ReaderAction[];
} & ({ card: LetterCardData } | { preview: string });

export type ViewInput = {
  current: Letter | null;
  selection: Selection | null;
  alert: ReaderAlert | null;
  reported: string[];
  userName: string;
};

export function buildReaderView(input: ViewInput): ReaderView | null {
  const { current, selection } = input;
  if (!current || !selection) return null;
  if (selection.kind === 'sent') return sentView(current, input);
  return receivedView(current, input);
}
