'use client';

import { useState } from 'react';

import type { FriendRequest } from '@/entities/friend';

export function useRequestDetail() {
  const [request, setRequest] = useState<FriendRequest | null>(null);
  const [open, setOpen] = useState(false);

  const show = (target: FriendRequest) => {
    setRequest(target);
    setOpen(true);
  };

  const close = () => setOpen(false);

  return { request, open, show, close };
}

export type RequestDetail = ReturnType<typeof useRequestDetail>;
