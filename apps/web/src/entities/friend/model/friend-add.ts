import { friendStatus } from '../api/demo-requests';

export type FriendAddTarget = { name: string; uid?: string; tone?: number };

export type FriendAddView = { hidden: boolean; disabled: boolean; label: string };

export function friendAddView(person?: FriendAddTarget | null): FriendAddView {
  const status = friendStatus(person?.uid);
  return {
    hidden: status !== 'member' && status !== 'requested',
    disabled: status === 'requested',
    label: status === 'requested' ? '요청함' : '친구 요청',
  };
}
