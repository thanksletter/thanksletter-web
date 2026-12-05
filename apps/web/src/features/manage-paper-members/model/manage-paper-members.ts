import { type RollingGroup, updateGroup } from '@/entities/rolling-paper';

export function kickMember(group: RollingGroup, memberId: string, nameOf: (id: string) => string) {
  updateGroup(group.id, { members: group.members.filter((item) => item !== memberId) });
  return `${nameOf(memberId)} 님을 그룹에서 내보냈어요.`;
}

export function inviteMember(group: RollingGroup, memberId: string, name: string) {
  updateGroup(group.id, { members: [...group.members, memberId] });
  return `${name} 님을 그룹에 초대했어요.`;
}

export function leaveGroup(group: RollingGroup) {
  updateGroup(group.id, { members: group.members.filter((id) => id !== 'mine') });
  return `${group.name} 그룹에서 나왔어요.`;
}
