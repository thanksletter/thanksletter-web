import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';

import { findGroup, type PaperInvite, readInvites } from '@/entities/rolling-paper';
import { answerPaperInvite } from '@/features/answer-paper-invite';

import { personOf } from './people';
import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type InviteDeps = {
  ready: boolean;
  state: PaperState;
  dialogs: Dialogs;
  notify: (text: string) => void;
  onCreate: () => void;
};

export type InviteRow = {
  id: string;
  title: string;
  from: { name: string; tone: number };
  meta: string;
  answer: (accept: boolean) => void;
};

export function usePaperInvites({ ready, state, dialogs, notify, onCreate }: InviteDeps) {
  const [menu, setMenuState] = useState(false);
  const [version, reload] = useReducer((value: number) => value + 1, 0);
  const invites = useMemo(() => (ready && version >= 0 ? readInvites() : []), [ready, version]);
  const moreRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bindMore = useCallback((node: HTMLDivElement | null) => {
    moreRef.current = node;
  }, []);
  const bindButton = useCallback((node: HTMLButtonElement | null) => {
    buttonRef.current = node;
  }, []);

  const onDocumentClick = useEffectEvent((event: MouseEvent) => {
    if (!moreRef.current?.contains(event.target as Node)) setMenuState(false);
  });
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !menu) return;
    setMenuState(false);
    buttonRef.current?.focus();
  });

  useEffect(() => {
    const click = (event: MouseEvent) => onDocumentClick(event);
    const key = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', key);
    };
  }, []);

  function answer(invite: PaperInvite, accept: boolean) {
    const group = findGroup(invite.groupId);
    if (!group) return;
    notify(answerPaperInvite(invite, group, accept));
    reload();
    if (accept) state.refresh();
  }

  const rows: InviteRow[] = invites.flatMap((invite) => {
    const group = findGroup(invite.groupId);
    if (!group) return [];
    const from = personOf(invite.from, state.userName);
    const firstId = group.members.find((id) => id !== invite.from) ?? invite.from;
    const first = personOf(firstId, state.userName).name;
    const others = group.members.length - 1;
    return [
      {
        id: invite.id,
        title: group.name,
        from: { name: from.name, tone: from.tone },
        meta: others > 0 ? `${first} 외 ${others}명 참여` : `${first} 참여`,
        answer: (accept: boolean) => answer(invite, accept),
      },
    ];
  });

  return {
    menu,
    toggleMenu: () => {
      if (!menu) reload();
      setMenuState(!menu);
    },
    bindMore,
    bindButton,
    count: invites.length,
    rows,
    create: () => {
      setMenuState(false);
      onCreate();
    },
    openInvites: () => {
      setMenuState(false);
      reload();
      dialogs.openDialog('invites');
    },
    startCreate: () => {
      dialogs.closeDialog('invites');
      onCreate();
    },
  };
}

export type PaperInvites = ReturnType<typeof usePaperInvites>;
