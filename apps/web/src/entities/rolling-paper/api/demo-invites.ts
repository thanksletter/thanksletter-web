import { readJSON, writeJSON } from '@/shared/lib/store';

const SENT_INVITES_KEY = 'thanksletter.demo.sentInvites';

type SentInvite = { groupId: string; to: string };

const readSent = () => readJSON<SentInvite[]>(SENT_INVITES_KEY, () => [], Array.isArray);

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
