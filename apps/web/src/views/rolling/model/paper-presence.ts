import { toneOf } from '@/entities/friend';
import type { PaperMemberResponse, RollingGroup } from '@/entities/rolling-paper';

import type { CursorStyle } from './cursor-style';
import { personOf } from './people';
import type { RemoteCursors } from './remote-cursors';

export type PresenceMember = {
  id: string;
  name: string;
  owner: boolean;
  me: boolean;
  viewing: boolean;
  tone: number;
};

export type Presence = { members: PresenceMember[]; viewing: number };

export const MAX_FACES = 4;

type PresenceInput = {
  group: RollingGroup | null;
  serverMembers: PaperMemberResponse[] | undefined;
  me: { userSeq: number | undefined; name: string; style: CursorStyle };
  cursors: RemoteCursors;
  live: boolean;
};

type BaseMember = { id: string; userSeq: number | null; name: string; owner: boolean; me: boolean };

function baseMembers({ group, serverMembers, me }: PresenceInput): BaseMember[] {
  if (serverMembers) {
    return serverMembers.map((member) => ({
      id: String(member.userSeq),
      userSeq: member.userSeq,
      name: member.nickname,
      owner: member.owner,
      me: member.userSeq === me.userSeq,
    }));
  }
  if (!group) {
    return [{ id: 'mine', userSeq: me.userSeq ?? null, name: me.name, owner: false, me: true }];
  }
  return group.members.map((id) => ({
    id,
    userSeq: id === 'mine' ? (me.userSeq ?? null) : Number(id) || null,
    name: personOf(id, me.name).name,
    owner: id === group.owner,
    me: id === 'mine',
  }));
}

export function paperPresence(input: PresenceInput): Presence {
  const { me, cursors, live } = input;
  const members: PresenceMember[] = baseMembers(input).map((member) => {
    const cursor = member.userSeq === null ? undefined : cursors.get(member.userSeq);
    const viewing = member.me || (live && cursor !== undefined);
    const fallbackTone = member.userSeq === null ? 8 : toneOf(member.userSeq);
    return {
      id: member.id,
      name: member.me ? me.name || member.name : member.name,
      owner: member.owner,
      me: member.me,
      viewing,
      tone: member.me ? me.style.tone : (cursor?.tone ?? fallbackTone),
    };
  });
  const listed = new Set(members.map((member) => member.id));
  const guests: PresenceMember[] = live
    ? [...cursors.values()]
        .filter((cursor) => !listed.has(String(cursor.userSeq)) && cursor.userSeq !== me.userSeq)
        .map((cursor) => ({
          id: String(cursor.userSeq),
          name: cursor.name,
          owner: false,
          me: false,
          viewing: true,
          tone: cursor.tone,
        }))
    : [];
  const all = [...members, ...guests].sort(
    (left, right) =>
      Number(right.me) - Number(left.me) || Number(right.viewing) - Number(left.viewing),
  );
  return { members: all, viewing: all.filter((member) => member.viewing).length };
}
