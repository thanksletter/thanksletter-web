import { useEffect, useEffectEvent, useRef } from 'react';

import { useDemoSession } from '@/entities/user';

export type MemberChange = { userSeq: number | undefined; lastMember: number | undefined };

export function useMemberChange(onChange: (change: MemberChange) => void) {
  const userSeq = useDemoSession()?.userSeq;
  const shown = useRef<{ userSeq: number | undefined } | null>(null);
  const lastMember = useRef<number | undefined>(undefined);
  const notify = useEffectEvent(onChange);

  useEffect(() => {
    const previous = shown.current;
    if (previous === null && userSeq === undefined) return;
    const change = { userSeq, lastMember: lastMember.current };
    shown.current = { userSeq };
    lastMember.current = userSeq ?? lastMember.current;
    if (previous !== null && previous.userSeq !== userSeq) notify(change);
  }, [userSeq]);
}
