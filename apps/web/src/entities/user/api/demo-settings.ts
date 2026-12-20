import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';
import { hasServerFields } from '@/shared/lib/server-fields';
import { readJSON, writeJSON } from '@/shared/lib/store';

const USER_ID_KEY = 'thanksletter.demo.userId';
const USER_ID_CHANGED_KEY = 'thanksletter.demo.userIdChangedAt';
const DAY = 24 * 60 * 60 * 1000;

export const USER_ID_COOLDOWN_DAYS = 30;
const TAKEN_USER_IDS = ['thanksletter', 'admin'];

export const USER_ID_MIN = 2;
export const USER_ID_MAX = 20;
export const USER_ID_PATTERN = /^.{2,20}$/u;

export const normalizeUserId = (value: string) => value.trim();

export const readBrowserStatus = () => readMemberValue<string>('status', () => '');

export const STATUS_LOCK = 'status';

export const readServerStatus = () => readMemberValue<string | null>('server-status', () => null);

export const readStatus = () =>
  (hasServerFields() ? readServerStatus() : null) ?? readBrowserStatus();

export function saveServerStatus(text: string | null) {
  writeMemberValue('server-status', text);
}

export function saveStatus(text: string) {
  writeMemberValue('status', text);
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
