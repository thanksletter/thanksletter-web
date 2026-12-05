'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

import { useRollingContext } from '../../model/rolling-context';

export function SearchSync() {
  const search = useSearchParams().toString();
  const { navigation } = useRollingContext();
  const onSearchChange = useEffectEvent((next: string) => navigation.syncSearch(next));

  useEffect(() => {
    onSearchChange(search);
  }, [search]);

  return null;
}
