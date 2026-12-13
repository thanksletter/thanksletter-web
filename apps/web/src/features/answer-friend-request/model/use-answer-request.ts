'use client';

import { useToast } from '@thanksletter/ui/toast';

import {
  block,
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

export function useAnswerRequest({ notify, onRequestsEmpty }: AnswerRequestOptions) {
  const toast = useToast();

  const saveRequests = (next: FriendsState) => {
    saveFriends(next);
    if (next.requests.length === 0) onRequestsEmpty();
  };

  const accept = (target: FriendRequest) => {
    const { next } = withoutRequest(target);
    next.friends.push({
      id: `f-${target.id}`,
      name: target.name,
      uid: target.uid,
      tone: target.tone,
      sub: '방금 친구가 됐어요',
    });
    saveRequests(next);
    notify(`${target.name} 님과 친구가 됐어요.`);
  };

  const reject = (target: FriendRequest) => {
    const { next, index } = withoutRequest(target);
    saveRequests(next);
    toast.show(`${target.name} 님의 요청을 거절했어요.`, '되돌리기', () => {
      const current = readFriends();
      current.requests.splice(Math.max(index, 0), 0, target);
      saveFriends(current);
    });
  };

  const blockRequest = (target: FriendRequest) => {
    saveRequests(withoutRequest(target).next);
    block({ id: target.id, name: target.name, date: '오늘' });
    notify(`${target.name} 님을 차단했어요. 더 이상 친구 요청을 받지 않아요.`);
  };

  return { accept, reject, blockRequest };
}
