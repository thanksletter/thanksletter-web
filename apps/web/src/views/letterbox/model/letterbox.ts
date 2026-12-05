import { type FriendRequest, readBlocked, readFriends } from '@/entities/friend';
import {
  collectReceived,
  DEMO_DRAFT,
  type Draft,
  type Letter,
  type LetterPerson,
  OUTBOX,
  readDraft,
  readSent,
  readTrash,
} from '@/entities/letter';
import { readUserId } from '@/entities/user';
import { blockIdOf } from '@/features/block-user';

export const TABS = ['received', 'sent'] as const;

export type Tab = (typeof TABS)[number];

export type LetterKind = 'received' | 'sent' | 'draft';

export type DraftItem = Draft & { code: string; recipient: LetterPerson; removeOn: string };

export type Selection = { kind: LetterKind; code: string };

export const isTab = (value: unknown): value is Tab =>
  typeof value === 'string' && (TABS as readonly string[]).includes(value);

export function collectDrafts(): DraftItem[] {
  const draft = readDraft();
  const own: DraftItem[] = draft?.recipient
    ? [{ ...draft, recipient: draft.recipient, code: 'own-draft', removeOn: '12월 31일' }]
    : [];
  const demo = DEMO_DRAFT.recipient ?? { name: '' };
  return [
    ...own,
    { ...DEMO_DRAFT, recipient: demo, removeOn: DEMO_DRAFT.removeOn ?? '', code: 'demo-draft' },
  ];
}

export function collectSent(): Letter[] {
  const own = readSent().map((letter) => ({ ...letter, short: '오늘' }));
  return [...own, ...OUTBOX];
}

export function requestText(requests: FriendRequest[]) {
  const [first] = requests;
  if (!first) return '';
  if (requests.length === 1) return `${first.name} 님이 친구 요청을 보냈어요`;
  return `${first.name} 님 외 ${requests.length - 1}명이 친구 요청을 보냈어요`;
}

export function matches(
  person: LetterPerson | null | undefined,
  body: string | undefined,
  query: string,
) {
  if (!query) return true;
  return `${person?.name ?? ''} ${body ?? ''}`.toLowerCase().includes(query);
}

export const normalize = (value: string) => value.trim().toLowerCase();

export const emptyText = (value: string) => `'${value.trim()}'에 맞는 편지가 없어요`;

export const isBlocked = (letter: Letter) =>
  readBlocked().some(
    (item) => item.id === blockIdOf(letter) || (item.uid && item.uid === letter.from.uid),
  );

export const toneOf = (person: LetterPerson) => person.tone ?? 8;

export const initialOf = (person: LetterPerson) => person.name.slice(0, 1);

export function findLetter(selection: Selection | null): Letter | DraftItem | null {
  if (!selection) return null;
  const { kind, code } = selection;
  if (kind === 'received')
    return collectReceived(readUserId).find((item) => item.code === code) ?? null;
  if (kind === 'sent') return collectSent().find((item) => item.code === code) ?? null;
  return collectDrafts().find((item) => item.code === code) ?? null;
}

export function collectAll() {
  return {
    received: collectReceived(readUserId),
    drafts: collectDrafts(),
    sent: collectSent(),
    requests: readFriends().requests,
    trashCount: readTrash().length,
  };
}

export type LetterboxData = ReturnType<typeof collectAll>;

export type HistoryEntry = {
  tab?: unknown;
  kind?: unknown;
  code?: unknown;
  detail?: unknown;
} | null;

export const readEntry = (): HistoryEntry => history.state as HistoryEntry;

export function selectionOf(entry: HistoryEntry): Selection | null {
  const kind = entry?.kind;
  const code = entry?.code;
  const valid = kind === 'received' || kind === 'sent' || kind === 'draft';
  return valid && typeof code === 'string' ? { kind, code } : null;
}
