import type { QueryClient } from '@tanstack/react-query';

import {
  cancelInvite,
  inviteMember as sendInvitation,
  leavePaper,
  removeMember,
  type RollingGroup,
  sendInvite,
  setPapers,
} from '@/entities/rolling-paper';

export async function kickMember(group: RollingGroup, memberId: string, name: string) {
  await removeMember(group.id, memberId);
  return `${name} 님을 그룹에서 내보냈어요.`;
}

export async function inviteMember(group: RollingGroup, memberId: string, name: string) {
  await sendInvitation(group.id, memberId);
  sendInvite(group.id, memberId);
  return `${name} 님에게 참여 요청을 보냈어요.`;
}

export function cancelMemberInvite(groupId: string, memberId: string, name: string) {
  cancelInvite(groupId, memberId);
  return `${name} 님에게 보낸 초대를 취소했어요.`;
}

export async function leaveGroup(queryClient: QueryClient, group: RollingGroup) {
  await leavePaper(group.id);
  setPapers(queryClient, (papers) => papers.filter((paper) => paper.paperId !== group.id));
  return `${group.name} 그룹에서 나왔어요.`;
}
