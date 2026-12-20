'use client';

import { createContext, useContext } from 'react';

import type { Friend, FriendRequest } from '@/entities/friend';

import type { FriendMenu } from './use-friend-menu';

export type FriendsApi = {
  menu: FriendMenu;
  memoOf: (id: string) => string;
  onUnfriend: () => void;
  onEditMemo: (friend: Friend) => void;
  onOpenRequest: (request: FriendRequest) => void;
  isAnswering: (requestId: string) => boolean;
  onAccept: (request: FriendRequest) => void;
  onReject: (request: FriendRequest) => void;
};

export const FriendsContext = createContext<FriendsApi | null>(null);

export function useFriendsApi() {
  const api = useContext(FriendsContext);
  if (!api) throw new Error('FriendsContext 안에서 사용합니다.');
  return api;
}
