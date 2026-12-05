'use client';

import { useCallback, useEffect, useState } from 'react';

import type { Friend } from '@/entities/friend';

export function useFriendMenu() {
  const [friend, setFriend] = useState<Friend | null>(null);
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuElement, bindMenu] = useState<HTMLDivElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setMoreOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (!menuElement?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const more = document.querySelector<HTMLButtonElement>(
        '[data-friend-more][aria-expanded="true"]',
      );
      close();
      more?.focus();
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close, menuElement]);

  const toggle = (target: Friend) => {
    const wasOpen = open && friend?.id === target.id;
    setMoreOpen(false);
    setOpen(!wasOpen);
    if (!wasOpen) setFriend(target);
  };

  const isOpenFor = (id: string) => open && friend?.id === id;

  const toggleMore = () => setMoreOpen((value) => !value);

  return { friend, moreOpen, bindMenu, toggle, close, isOpenFor, toggleMore };
}

export type FriendMenu = ReturnType<typeof useFriendMenu>;
