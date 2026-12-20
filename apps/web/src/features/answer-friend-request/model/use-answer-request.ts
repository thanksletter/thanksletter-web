'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import {
  acceptFriendRequest,
  block,
  blockUser,
  declineFriendRequest,
  type FriendRequest,
  type FriendsState,
  readFriends,
  saveFriends,
} from '@/entities/friend';

type AnswerRequestOptions = {
  notify: (message: string) => void;
  onRequestsEmpty: () => void;
};

function withoutRequest(target: FriendRequest) {
  const next = readFriends();
  const index = next.requests.findIndex((item) => item.id === target.id);
  next.requests = next.requests.filter((item) => item.id !== target.id);
  return { next, index };
}

function restoreRequest(target: FriendRequest, index: number) {
  const current = readFriends();
  if (current.requests.some((item) => item.id === target.id)) return;
  current.requests.splice(Math.max(index, 0), 0, target);
  saveFriends(current);
}

export function useAnswerRequest({ notify, onRequestsEmpty }: AnswerRequestOptions) {
  const toast = useToast();

  const saveRequests = (next: FriendsState) => {
    saveFriends(next);
    if (next.requests.length === 0) onRequestsEmpty();
  };

  const send = async (call: () => Promise<void>) => {
    try {
      await call();
      return true;
    } catch (error) {
      toast.show(readErrorMessage(error));
      return false;
    }
  };

  const accept = async (target: FriendRequest) => {
    if (!(await send(() => acceptFriendRequest(target.id)))) return;
    const { next } = withoutRequest(target);
    next.friends.unshift({
      id: target.uid,
      name: target.name,
      uid: target.uid,
      tone: target.tone,
      photo: target.photo,
      sub: '방금 친구가 됐어요',
    });
    saveRequests(next);
    notify(`${target.name} 님과 친구가 됐어요.`);
  };

  const commitReject = async (target: FriendRequest, index: number) => {
    if (!(await send(() => declineFriendRequest(target.id)))) restoreRequest(target, index);
  };

  const reject = (target: FriendRequest) => {
    const { next, index } = withoutRequest(target);
    saveRequests(next);
    toast.show(
      `${target.name} 님의 요청을 거절했어요.`,
      '되돌리기',
      () => restoreRequest(target, index),
      () => void commitReject(target, index),
    );
  };

  const blockRequest = async (target: FriendRequest) => {
    if (!(await send(() => blockUser(target.uid)))) return;
    saveRequests(withoutRequest(target).next);
    block({ id: target.uid, name: target.name, uid: target.uid, date: '오늘' });
    notify(`${target.name} 님을 차단했어요. 더 이상 친구 요청을 받지 않아요.`);
  };

  return {
    accept: (target: FriendRequest) => void accept(target),
    reject,
    blockRequest: (target: FriendRequest) => void blockRequest(target),
  };
}
