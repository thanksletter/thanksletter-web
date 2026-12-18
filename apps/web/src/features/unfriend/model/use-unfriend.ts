'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import { deleteFriend, type Friend, readFriends, saveFriends } from '@/entities/friend';

function restoreFriend(friend: Friend, index: number) {
  const current = readFriends();
  if (current.friends.some((item) => item.id === friend.id)) return;
  current.friends.splice(Math.max(index, 0), 0, friend);
  saveFriends(current);
}

export function useUnfriend() {
  const toast = useToast();

  const commit = async (friend: Friend, index: number) => {
    try {
      await deleteFriend(friend.uid);
    } catch (error) {
      restoreFriend(friend, index);
      toast.show(readErrorMessage(error));
    }
  };

  return (friend: Friend) => {
    const next = readFriends();
    const index = next.friends.findIndex((item) => item.id === friend.id);
    next.friends = next.friends.filter((item) => item.id !== friend.id);
    saveFriends(next);
    toast.show(
      `${friend.name} 님과 친구를 해제했어요.`,
      '되돌리기',
      () => restoreFriend(friend, index),
      () => void commit(friend, index),
    );
  };
}
