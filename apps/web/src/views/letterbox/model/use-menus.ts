'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

function useMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  return { open, setOpen, wrapRef, buttonRef, toggle: () => setOpen((value) => !value) };
}

export type MenuControl = ReturnType<typeof useMenu>;

export function useMenus() {
  const box = useMenu();
  const letter = useMenu();

  const onClick = useEffectEvent((event: MouseEvent) => {
    const target = event.target as Node;
    if (!letter.wrapRef.current?.contains(target)) letter.setOpen(false);
    if (!box.wrapRef.current?.contains(target)) box.setOpen(false);
  });

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    const menu = [letter, box].find((item) => item.open);
    if (!menu) return;
    menu.setOpen(false);
    menu.buttonRef.current?.focus();
  });

  useEffect(() => {
    const click = (event: MouseEvent) => onClick(event);
    const keyDown = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener('click', click);
    document.addEventListener('keydown', keyDown);
    return () => {
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', keyDown);
    };
  }, []);

  const closeAll = () => {
    box.setOpen(false);
    letter.setOpen(false);
  };

  return { box, letter, closeAll };
}
