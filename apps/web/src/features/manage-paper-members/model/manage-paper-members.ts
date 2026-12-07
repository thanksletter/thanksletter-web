import {
  inviteMember as sendInvitation,
  leavePaper,
  removeMember,
  type RollingGroup,
  unlistPaper,
} from '@/entities/rolling-paper';

export async function kickMember(group: RollingGroup, memberId: string, name: string) {
  await removeMember(group.id, memberId);
  return `${name} 님을 그룹에서 내보냈어요.`;
}

export async function inviteMember(group: RollingGroup, memberId: string, name: string) {
  await sendInvitation(group.id, memberId);
  return `${name} 님에게 참여 요청을 보냈어요.`;
}

export async function leaveGroup(group: RollingGroup) {
  await leavePaper(group.id);
  unlistPaper(group.id);
  return `${group.name} 그룹에서 나왔어요.`;
}
