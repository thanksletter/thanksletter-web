'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import { deleteFriend, type Friend, readFriends, saveFriends } from '@/entities/friend';

export function useUnfriend() {
  const toast = useToast();

  return async (friend: Friend) => {
    try {
      await deleteFriend(friend.uid);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    const next = readFriends();
    next.friends = next.friends.filter((item) => item.id !== friend.id);
    saveFriends(next);
    toast.show(`${friend.name} 님과 친구를 해제했어요.`);
  };
}
