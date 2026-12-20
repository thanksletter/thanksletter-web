'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Fragment, type ReactNode, useEffect, useReducer, useRef } from 'react';

import { useDemoSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';

type MemberScopeProps = { children: ReactNode };

export function MemberScope({ children }: MemberScopeProps) {
  const client = useQueryClient();
  const userSeq = useDemoSession()?.userSeq;
  const shown = useRef<{ userSeq: number | undefined } | null>(null);
  const lastMember = useRef<number | undefined>(undefined);
  const [screen, restartScreen] = useReducer((value: number) => value + 1, 0);

  useEffect(() => {
    const previous = shown.current;
    if (previous === null && userSeq === undefined) return;
    shown.current = { userSeq };
    const member = lastMember.current;
    if (userSeq !== undefined) lastMember.current = userSeq;
    if (previous === null || previous.userSeq === userSeq) return;
    client.removeQueries({ type: 'inactive' });
    void client.resetQueries();
    const changed = userSeq === undefined ? location.pathname !== routes.write : member !== userSeq;
    if (changed) restartScreen();
  }, [client, userSeq]);

  return <Fragment key={screen}>{children}</Fragment>;
}
