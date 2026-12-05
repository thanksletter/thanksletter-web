import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';

export function usePaperMenus() {
  const [paperMenu, setPaperMenu] = useState(false);
  const [membersMenu, setMembersMenu] = useState(false);
  const paperMenuRef = useRef<HTMLDivElement>(null);
  const membersRef = useRef<HTMLDivElement>(null);
  const membersButtonRef = useRef<HTMLButtonElement>(null);

  const onDocumentClick = useEffectEvent((event: MouseEvent) => {
    const target = event.target as Element;
    if (!paperMenuRef.current?.contains(target) && !target.closest('[data-paper-toggle]')) {
      setPaperMenu(false);
    }
    if (!membersRef.current?.contains(target)) setMembersMenu(false);
  });

  useEffect(() => {
    const listener = (event: MouseEvent) => onDocumentClick(event);
    document.addEventListener('click', listener);
    return () => document.removeEventListener('click', listener);
  }, []);

  const bindPaperMenu = useCallback((node: HTMLDivElement | null) => {
    paperMenuRef.current = node;
  }, []);
  const bindMembers = useCallback((node: HTMLDivElement | null) => {
    membersRef.current = node;
  }, []);
  const bindMembersButton = useCallback((node: HTMLButtonElement | null) => {
    membersButtonRef.current = node;
  }, []);

  return {
    paperMenu,
    setPaperMenu,
    membersMenu,
    setMembersMenu,
    bindPaperMenu,
    bindMembers,
    bindMembersButton,
    focusMembersButton: () => membersButtonRef.current?.focus(),
    closeAll: () => {
      setPaperMenu(false);
      setMembersMenu(false);
    },
  };
}

export type PaperMenus = ReturnType<typeof usePaperMenus>;
