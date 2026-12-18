import { readJSON, writeJSON } from '@/shared/lib/store';

import { type PaperInvite } from '../model/group';
import { findGroup, joinGroup } from './demo-groups';

const INVITES_KEY = 'thanksletter.demo.paper-invites.v2';
const SENT_INVITES_KEY = 'thanksletter.demo.sentInvites';

const DEFAULT_INVITES: PaperInvite[] = [
  { id: 'i-climb', groupId: 'g-climb', from: 'f-minjun' },
  { id: 'i-study', groupId: 'g-study', from: 'f-seoyeon' },
  { id: 'i-family', groupId: 'g-family', from: 'f-jimin' },
  { id: 'i-run', groupId: 'g-run', from: 'f-hajun' },
  { id: 'i-cook', groupId: 'g-cook', from: 'f-sua' },
  { id: 'i-trip', groupId: 'g-trip', from: 'f-doyun' },
  { id: 'i-movie', groupId: 'g-movie', from: 'f-jimin' },
  { id: 'i-design', groupId: 'g-design', from: 'f-seoyeon' },
  { id: 'i-alumni', groupId: 'g-alumni', from: 'f-minjun' },
  { id: 'i-board', groupId: 'g-board', from: 'f-hajun' },
];

type SentInvite = { groupId: string; to: string };

const readAll = () => readJSON<PaperInvite[]>(INVITES_KEY, () => structuredClone(DEFAULT_INVITES));
const readSent = () => readJSON<SentInvite[]>(SENT_INVITES_KEY, () => [], Array.isArray);

export function readInvites() {
  return readAll().filter((invite) => {
    const group = findGroup(invite.groupId);
    return Boolean(group) && !group?.members.includes('mine');
  });
}

export function answerInvite(id: string, accept: boolean) {
  const invites = readAll();
  const invite = invites.find((item) => item.id === id);
  if (!invite) return null;
  if (accept) joinGroup(invite.groupId);
  writeJSON(
    INVITES_KEY,
    invites.filter((item) => item.id !== id),
  );
  return invite;
}

export const sentInvites = (groupId: string) =>
  readSent()
    .filter((invite) => invite.groupId === groupId)
    .map((invite) => invite.to);

export function sendInvite(groupId: string, to: string) {
  if (sentInvites(groupId).includes(to)) return;
  writeJSON(SENT_INVITES_KEY, [...readSent(), { groupId, to }]);
}

export function cancelInvite(groupId: string, to: string) {
  writeJSON(
    SENT_INVITES_KEY,
    readSent().filter((invite) => !(invite.groupId === groupId && invite.to === to)),
  );
}
