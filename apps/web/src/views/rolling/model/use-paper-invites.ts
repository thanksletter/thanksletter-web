import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';

import { toneOf } from '@/entities/friend';
import { inviteListQuery, loadPapers, type PaperInviteResponse } from '@/entities/rolling-paper';
import { isSignedIn } from '@/entities/user';
import { answerPaperInvite } from '@/features/answer-paper-invite';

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
  const queryClient = useQueryClient();
  const toast = useToast();
  const [menu, setMenuState] = useState(false);
  const [hidden, setHidden] = useState<ReadonlySet<number>>(() => new Set());
  const list = useQuery({ ...inviteListQuery(), enabled: ready && isSignedIn() });
  const invites = (list.data ?? []).filter((invite) => !hidden.has(invite.invitationSeq));
  const reload = () => void list.refetch();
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

  function setHiddenInvite(invite: PaperInviteResponse, hide: boolean) {
    setHidden((current) => {
      const next = new Set(current);
      if (hide) next.add(invite.invitationSeq);
      else next.delete(invite.invitationSeq);
      return next;
    });
  }

  async function refreshInvites(invite: PaperInviteResponse) {
    await queryClient.invalidateQueries({ queryKey: inviteListQuery().queryKey });
    setHiddenInvite(invite, false);
  }

  async function accept(invite: PaperInviteResponse) {
    setHiddenInvite(invite, true);
    try {
      notify(await answerPaperInvite(invite, true));
      await loadPapers(queryClient).catch(() => null);
      state.refresh();
    } catch (error) {
      notify(readErrorMessage(error));
    }
    await refreshInvites(invite);
  }

  async function commitDecline(invite: PaperInviteResponse) {
    try {
      await answerPaperInvite(invite, false);
    } catch (error) {
      notify(readErrorMessage(error));
    }
    await refreshInvites(invite);
  }

  function decline(invite: PaperInviteResponse) {
    setHiddenInvite(invite, true);
    toast.show(
      `${invite.title} 참여 요청을 거절했어요.`,
      '되돌리기',
      () => setHiddenInvite(invite, false),
      () => void commitDecline(invite),
    );
  }

  const rows: InviteRow[] = invites.map((invite) => ({
    id: String(invite.invitationSeq),
    title: invite.title,
    from: { name: invite.inviterNickname, tone: toneOf(invite.inviterUserSeq) },
    meta: `${invite.memberCount}명 참여`,
    answer: (yes: boolean) => (yes ? void accept(invite) : decline(invite)),
  }));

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
