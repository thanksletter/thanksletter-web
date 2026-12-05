'use client';

import { useToast } from '@thanksletter/ui/toast';

import { type Friend, readFriends, saveFriends } from '@/entities/friend';

export function useUnfriend() {
  const toast = useToast();

  return (friend: Friend) => {
    const next = readFriends();
    const index = next.friends.findIndex((item) => item.id === friend.id);
    next.friends = next.friends.filter((item) => item.id !== friend.id);
    saveFriends(next);
    toast.show(`${friend.name} 님과 친구를 해제했어요.`, '되돌리기', () => {
      const current = readFriends();
      current.friends.splice(Math.max(index, 0), 0, friend);
      saveFriends(current);
    });
  };
}
