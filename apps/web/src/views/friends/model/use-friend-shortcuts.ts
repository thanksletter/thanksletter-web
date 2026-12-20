'use client';

import { readErrorMessage, readErrorStatus } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';

import type { Friend } from '@/entities/friend';
import { fetchFriendShareToken } from '@/entities/rolling-paper';
import { useWriteTo } from '@/features/start-writing';
import { routes } from '@/shared/config/routes';

const NOT_FOUND = 404;

export function useFriendShortcuts() {
  const router = useRouter();
  const toast = useToast();
  const writeTo = useWriteTo();
  const opening = useRef(false);

  const write = (friend: Friend) =>
    writeTo({ name: friend.name, uid: friend.uid, tone: friend.tone });

  async function paper(friend: Friend) {
    if (opening.current) return;
    opening.current = true;
    try {
      const shareToken = await fetchFriendShareToken(friend.uid);
      if (!shareToken) {
        toast.show(`${friend.name} 님의 롤링 페이퍼를 확인할 수 없어요.`);
        return;
      }
      router.push(`${routes.rolling}?link=${encodeURIComponent(shareToken)}`);
    } catch (error) {
      toast.show(
        readErrorStatus(error) === NOT_FOUND
          ? `${friend.name} 님의 롤링 페이퍼를 확인할 수 없어요.`
          : readErrorMessage(error),
      );
    } finally {
      opening.current = false;
    }
  }

  return { write, paper };
}
