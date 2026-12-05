'use client';

import { useRouter } from 'next/navigation';

import type { Friend } from '@/entities/friend';
import { useWriteTo } from '@/features/start-writing';
import { routes } from '@/shared/config/routes';

export function useFriendShortcuts() {
  const router = useRouter();
  const writeTo = useWriteTo();

  const write = (friend: Friend) =>
    writeTo({ name: friend.name, uid: friend.uid, tone: friend.tone });

  const paper = (friend: Friend) => router.push(`${routes.rolling}?of=${friend.id}`);

  return { write, paper };
}
