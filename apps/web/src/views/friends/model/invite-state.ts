import type { FriendInviterResponse, FriendRequestResult } from '@/entities/friend';
import { toneOf } from '@/entities/friend';

export type Inviter = { name: string; tone: number; uid: string; own: boolean; friend: boolean };

export type InviteState = 'ask' | 'done' | 'friend' | 'own' | 'invalid' | 'failed';

export type InviteView = { state: InviteState; title: string; body: string };

const TOKEN_PATTERN = /^[A-Za-z0-9]{32}$/;

export const isInviteCode = (code: string) => TOKEN_PATTERN.test(code);

export const toInviter = ({
  inviterUserSeq,
  nickname,
  own,
  friend,
}: FriendInviterResponse): Inviter => ({
  name: nickname,
  tone: toneOf(inviterUserSeq),
  uid: String(inviterUserSeq),
  own,
  friend,
});

export const invalidView: InviteView = {
  state: 'invalid',
  title: '더 이상 사용할 수 없는 초대 링크예요',
  body: '초대한 사람에게 새 링크를 받아 주세요.',
};

export const failedView: InviteView = {
  state: 'failed',
  title: '초대 링크를 확인하지 못했어요',
  body: '연결 상태를 확인한 뒤 다시 시도해 주세요.',
};

export const signedOutView: InviteView = {
  state: 'ask',
  title: '친구 초대를 받았어요',
  body: '로그인하면 초대한 사람을 확인하고 바로 친구를 맺을 수 있어요.',
};

export function inviteView(inviter: Inviter, preview: boolean): InviteView {
  if (inviter.own && !preview) {
    return {
      state: 'own',
      title: '내 초대 링크예요',
      body: '이 링크를 친구에게 보내 주세요. 링크를 받은 사람이 로그인한 뒤 친구 맺기를 누르면 친구가 돼요.',
    };
  }
  if (inviter.friend && !preview) {
    return {
      state: 'friend',
      title: `이미 ${inviter.name} 님과 친구예요`,
      body: '편지를 써서 마음을 전해 보세요.',
    };
  }
  return {
    state: 'ask',
    title: `${inviter.name} 님과 친구가 될까요?`,
    body: '친구가 되면 서로에게 편지를 쓰거나 롤링 페이퍼에 한마디 남길 수 있어요.',
  };
}

export function doneView(
  inviter: Inviter,
  result: FriendRequestResult,
  preview: boolean,
): InviteView {
  if (result === 'REQUESTED') {
    return {
      state: 'done',
      title: `${inviter.name} 님에게 친구 요청을 보냈어요`,
      body: `${inviter.name} 님이 요청을 수락하면 친구가 돼요.`,
    };
  }
  return {
    state: 'done',
    title: `${inviter.name} 님과 친구가 됐어요`,
    body: preview
      ? '미리 보기라 실제로 친구가 되지는 않아요.'
      : '이제 친구 목록에서 바로 편지를 작성할 수 있어요.',
  };
}
