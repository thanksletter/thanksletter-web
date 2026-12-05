import { isSolo, type PaperOwner } from '../model/group';
import { readGroups } from './demo-groups';

const MEMBERS: Record<string, { name: string; tone: number }> = {
  'u-minseo': { name: '민서', tone: 4 },
};

const LINKS: Record<string, string> = { chaewon: 'mine', minseo: 'u-minseo' };

export const MY_LINK = 'chaewon';

export function ownerOf(key: string): PaperOwner | null {
  if (key === 'mine') return { key, name: '', tone: 4 };
  const group = readGroups().find((item) => item.id === key);
  if (group) return { key, name: group.name, tone: 2, group };
  const member = MEMBERS[key];
  return member ? { key, ...member } : null;
}

export const ownerOfLink = (code: string) =>
  LINKS[code] ?? readGroups().find((group) => isSolo(group) && group.id === code)?.id ?? null;
