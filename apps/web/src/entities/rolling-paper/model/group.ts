import { type PaperBg } from './paper';

export type GroupKind = 'group' | 'solo';

export type RollingGroup = {
  id: string;
  name: string;
  owner: string;
  members: string[];
  kind?: GroupKind;
  password?: string;
};

export type PaperInvite = { id: string; groupId: string; from: string };

export type RemovedGroup = { group: RollingGroup; index: number };

export type PaperOwner = { key: string; name: string; tone: number; group?: RollingGroup };

export type NewPaper = {
  name: string;
  memberIds?: string[];
  background?: PaperBg;
  password?: string;
};

export const isSolo = (group?: RollingGroup | null) => group?.kind === 'solo';
