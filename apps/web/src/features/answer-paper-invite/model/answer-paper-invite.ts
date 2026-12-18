import { answerInvite, type PaperInvite, type RollingGroup } from '@/entities/rolling-paper';

export function answerPaperInvite(invite: PaperInvite, group: RollingGroup, accept: boolean) {
  answerInvite(invite.id, accept);
  return accept ? `${group.name}에 참여했어요.` : `${group.name} 참여 요청을 거절했어요.`;
}
