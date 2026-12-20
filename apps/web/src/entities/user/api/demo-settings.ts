import { readJSON, writeJSON } from '@/shared/lib/store';

export type NotifySettings = { paper: boolean; friend: boolean; letter: boolean };

export type NotifyKey = keyof NotifySettings;

const NOTIFY_KEY = 'thanksletter.demo.notify';
const NOTIFY_MUTED_KEY = 'thanksletter.demo.notifyMuted';
const STATUS_KEY = 'thanksletter.demo.status';
const USER_ID_KEY = 'thanksletter.demo.userId';
const USER_ID_CHANGED_KEY = 'thanksletter.demo.userIdChangedAt';
const DAY = 24 * 60 * 60 * 1000;

export const USER_ID_COOLDOWN_DAYS = 30;
const TAKEN_USER_IDS = ['thanksletter', 'admin'];

export const USER_ID_MIN = 2;
export const USER_ID_MAX = 20;
export const USER_ID_PATTERN = /^.{2,20}$/u;

export const normalizeUserId = (value: string) => value.trim();
const DEFAULT_NOTIFY: NotifySettings = { paper: true, friend: true, letter: true };

export const JOINED = '2026년 11월 가입';

export const readNotify = (): NotifySettings => ({
  ...DEFAULT_NOTIFY,
  ...readJSON<Partial<NotifySettings>>(NOTIFY_KEY, () => ({})),
});

export function saveNotify(key: NotifyKey, enabled: boolean) {
  writeJSON(NOTIFY_KEY, { ...readNotify(), [key]: enabled });
}

export const readNotifyMuted = () => readJSON<boolean>(NOTIFY_MUTED_KEY, () => false);

export function saveNotifyMuted(muted: boolean) {
  writeJSON(NOTIFY_MUTED_KEY, muted);
}

export const readStatus = () => readJSON<string>(STATUS_KEY, () => '');

export function saveStatus(text: string) {
  writeJSON(STATUS_KEY, text);
}

const createUserId = () => `thank_${Math.floor(Math.random() * 90000) + 10000}`;

function saveUserId(id: string) {
  writeJSON(USER_ID_KEY, id);
}

export function readUserId() {
  const saved = readJSON<string>(
    USER_ID_KEY,
    () => '',
    (value) => typeof value === 'string' && value !== '',
  );
  if (saved) return saved;
  const id = createUserId();
  saveUserId(id);
  return id;
}

export const isTakenUserId = (id: string) => TAKEN_USER_IDS.includes(id);

export function nextUserIdChange(now = Date.now()) {
  const changedAt = readJSON<number>(USER_ID_CHANGED_KEY, () => 0, Number.isFinite);
  const next = changedAt + USER_ID_COOLDOWN_DAYS * DAY;
  return changedAt && next > now ? new Date(next) : null;
}

export function changeUserId(id: string) {
  saveUserId(id);
  writeJSON(USER_ID_CHANGED_KEY, Date.now());
}
