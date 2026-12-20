import { answerInvite, type PaperInviteResponse } from '@/entities/rolling-paper';

export async function answerPaperInvite(invite: PaperInviteResponse, accept: boolean) {
  await answerInvite(invite.invitationSeq, accept);
  return accept ? `${invite.title}에 참여했어요.` : `${invite.title} 참여 요청을 거절했어요.`;
}
