'use client';

import { Fragment, type ReactNode, useReducer } from 'react';

import { routes } from '@/shared/config/routes';

import { useMemberChange } from './use-member-change';

type MemberScopeProps = { children: ReactNode };

export function MemberScope({ children }: MemberScopeProps) {
  const [screen, restartScreen] = useReducer((value: number) => value + 1, 0);

  useMemberChange(({ userSeq, lastMember }) => {
    const changed =
      userSeq === undefined ? location.pathname !== routes.write : lastMember !== userSeq;
    if (changed) restartScreen();
  });

  return <Fragment key={screen}>{children}</Fragment>;
}
