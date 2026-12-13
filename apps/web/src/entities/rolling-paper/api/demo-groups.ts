import { writeJSON } from '@/shared/lib/store';

import { type NewPaper, type RemovedGroup, type RollingGroup } from '../model/group';
import { DEFAULT_BG } from '../model/paper';
import { DEFAULT_GROUPS } from './default-groups';
import { savePaperBg } from './demo-paper-bg';

const GROUPS_KEY = 'thanksletter.demo.groups';

export function readGroups(): RollingGroup[] {
  try {
    const saved = JSON.parse(localStorage.getItem(GROUPS_KEY) ?? 'null') as RollingGroup[] | null;
    if (!saved) return structuredClone(DEFAULT_GROUPS);
    return saved.map((group) =>
      group.id === 'g-dev' && group.name === '개발팀 2026' ? { ...group, name: '개발팀' } : group,
    );
  } catch {
    return structuredClone(DEFAULT_GROUPS);
  }
}

function saveGroups(groups: RollingGroup[]) {
  writeJSON(GROUPS_KEY, groups);
}

export const myGroups = () => readGroups().filter((group) => group.members.includes('mine'));

export function createPaper({
  name,
  memberIds = [],
  background = DEFAULT_BG,
  password = '',
}: NewPaper) {
  const groups = readGroups();
  const group: RollingGroup = {
    id: `g-${Date.now().toString(36)}`,
    kind: 'group',
    name,
    owner: 'mine',
    members: ['mine', ...memberIds],
    password,
  };
  saveGroups([...groups, group]);
  savePaperBg(group.id, background);
  return group;
}

export function updateGroup(id: string, change: Partial<RollingGroup>) {
  saveGroups(readGroups().map((group) => (group.id === id ? { ...group, ...change } : group)));
}

export function findGroup(id: string): RollingGroup | null {
  const groups = readGroups();
  const saved = groups.find((group) => group.id === id);
  if (saved) return saved;
  const preset = DEFAULT_GROUPS.find((group) => group.id === id);
  if (!preset) return null;
  saveGroups([...groups, structuredClone(preset)]);
  return preset;
}

export function joinGroup(id: string) {
  const group = findGroup(id);
  if (group && !group.members.includes('mine')) {
    updateGroup(id, { members: [...group.members, 'mine'] });
  }
}

export function removeGroup(id: string): RemovedGroup | null {
  const groups = readGroups();
  const index = groups.findIndex((group) => group.id === id);
  if (index < 0) return null;
  const [group] = groups.splice(index, 1);
  if (!group) return null;
  saveGroups(groups);
  return { group, index };
}

export function restoreGroup({ group, index }: RemovedGroup) {
  const groups = readGroups().filter((item) => item.id !== group.id);
  groups.splice(Math.min(index, groups.length), 0, group);
  saveGroups(groups);
}
