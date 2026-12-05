import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Draft, type Letter, type LetterPerson } from '../model/letter';

export type OutboxStatus = 'unread' | 'read' | 'closed';

export type StatusBadge = { label: string; tone: string };

const CLOSED_KEY = 'thanksletter.demo.closed';
const OPENED_KEY = 'thanksletter.demo.opened';

const SENDER: LetterPerson = { name: '채원', self: true, tone: 4 };

export const DEMO_DRAFT: Draft = {
  recipient: { name: '하준', uid: 'hajun', tone: 1 },
  body: '하준아, 올해 프로젝트 마감 때 주말까지 같이 남아 줘서 고마워.',
  removeOn: '12월 31일',
};

export const OUTBOX: Letter[] = [
  {
    code: 'r2Hm',
    from: SENDER,
    to: { name: '엄마', uid: 'thank_10001', tone: 6 },
    body: '엄마, 올해 제 얘기 늘 끝까지 들어 줘서 고마워요.\n\n힘들 때마다 전화하면 항상 웃어 줘서 힘이 됐어요. 다음 달에 같이 밥 먹어요.',
    date: '2026년 12월 22일',
    short: '12월 22일',
    status: 'read',
    readAt: '12월 22일 오후 9:14',
  },
  {
    code: 'd4Tm',
    from: SENDER,
    to: { name: '도윤 팀장', uid: 'doyun.kim', tone: 3 },
    body: '팀장님, 올해 처음 맡은 프로젝트에서 믿고 맡겨 주셔서 감사했습니다. 덕분에 많이 배웠어요.',
    date: '2026년 12월 22일',
    short: '12월 22일',
    status: 'unread',
  },
  {
    code: 'x8Fs',
    from: SENDER,
    to: { name: '서연', uid: 'seoyeon', tone: 5 },
    body: '서연아, 이직 준비할 때 자기소개서 같이 봐 줘서 고마워. 덕분에 붙었어!',
    date: '2026년 12월 20일',
    short: '12월 20일',
    status: 'unread',
  },
  {
    code: 'h1Jn',
    from: SENDER,
    to: { name: '민서', uid: 'minseo', tone: 4 },
    body: '민서야, 올해 독서 모임 꾸준히 같이 나가 줘서 고마워.',
    date: '2026년 12월 19일',
    short: '12월 19일',
    status: 'unread',
  },
];

const DEFAULT_CLOSED = ['h1Jn'];

function readClosed() {
  return readJSON<string[]>(CLOSED_KEY, () => DEFAULT_CLOSED);
}

function writeClosed(codes: string[]) {
  writeJSON(CLOSED_KEY, codes);
}

export const isClosed = (code: string) => readClosed().includes(code);

export function closeLink(code: string) {
  if (!isClosed(code)) writeClosed([code, ...readClosed()]);
}

export function reopenLink(code: string) {
  writeClosed(readClosed().filter((item) => item !== code));
}

function readOpened() {
  return readJSON<Record<string, string>>(OPENED_KEY, () => ({}));
}

function openedAt() {
  const now = new Date();
  const hour = now.getHours();
  const minute = String(now.getMinutes()).padStart(2, '0');
  const half = hour < 12 ? '오전' : '오후';
  return `${now.getMonth() + 1}월 ${now.getDate()}일 ${half} ${hour % 12 || 12}:${minute}`;
}

export function markOpened(letter: Letter) {
  if (isClosed(letter.code) || letter.status === 'read') return;
  const opened = readOpened();
  if (opened[letter.code]) return;
  writeJSON(OPENED_KEY, { ...opened, [letter.code]: openedAt() });
}

export const readAtOf = (letter: Letter): string | undefined =>
  readOpened()[letter.code] ?? letter.readAt;

export function statusOf(letter: Letter): OutboxStatus {
  if (isClosed(letter.code)) return 'closed';
  if (readOpened()[letter.code]) return 'read';
  return letter.status ?? 'unread';
}

export const STATUS: Record<OutboxStatus, StatusBadge> = {
  unread: { label: '안 읽음', tone: 'blue' },
  read: { label: '읽음', tone: 'green' },
  closed: { label: '공개 중지', tone: '' },
};
