'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { useDemoSession } from '@/entities/user';

export function MemberCacheReset() {
  const client = useQueryClient();
  const userSeq = useDemoSession()?.userSeq;
  const shown = useRef<{ userSeq: number | undefined } | null>(null);

  useEffect(() => {
    const previous = shown.current;
    if (previous === null && userSeq === undefined) return;
    shown.current = { userSeq };
    if (previous === null || previous.userSeq === userSeq) return;
    client.removeQueries({ type: 'inactive' });
    void client.resetQueries();
  }, [client, userSeq]);

  return null;
}
