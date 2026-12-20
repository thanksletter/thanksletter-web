import type { QueryClient } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';

import {
  cancelInvitation,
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

const CONFLICT = 409;

export async function inviteMember(group: RollingGroup, memberId: string, name: string) {
  const alreadySent = await sendInvitation(group.id, memberId).then(
    () => false,
    (error: unknown) => {
      if (readErrorStatus(error) !== CONFLICT) throw error;
      return true;
    },
  );
  sendInvite(group.id, memberId);
  return alreadySent
    ? `${name} 님에게는 이미 참여 요청을 보냈어요.`
    : `${name} 님에게 참여 요청을 보냈어요.`;
}

const NOT_FOUND = 404;

const isHandledInvite = (error: unknown) => readErrorStatus(error) === CONFLICT;

export async function cancelMemberInvite(groupId: string, memberId: string, name: string) {
  try {
    await cancelInvitation(groupId, memberId);
  } catch (error) {
    if (isHandledInvite(error)) {
      cancelInvite(groupId, memberId);
      return `${name} 님이 이미 응답한 초대예요. 참여하지 않았다면 다시 초대할 수 있어요.`;
    }
    if (readErrorStatus(error) !== NOT_FOUND) throw error;
  }
  cancelInvite(groupId, memberId);
  return `${name} 님에게 보낸 초대를 취소했어요.`;
}

export async function leaveGroup(queryClient: QueryClient, group: RollingGroup) {
  await leavePaper(group.id);
  setPapers(queryClient, (papers) => papers.filter((paper) => paper.paperId !== group.id));
  return `${group.name} 그룹에서 나왔어요.`;
}
