'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { markFromSite } from './site-history';

let lastPath: string | null = null;

export function useSiteNavigationMarker() {
  const pathname = usePathname();

  useEffect(() => {
    if (lastPath !== null && lastPath !== pathname) markFromSite();
    lastPath = pathname;
  }, [pathname]);
}
