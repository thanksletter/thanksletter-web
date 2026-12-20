'use client';

import { useRouter } from 'next/navigation';
import { useLayoutEffect } from 'react';

import { hasLoginPending } from '@/entities/user';
import { routes } from '@/shared/config/routes';
import { isDirectEntryAllowed } from '@/shared/lib/direct-entry';
import { cameFromSite, markFromSite } from '@/shared/lib/site-history';

let checked = false;

export function EntryGuard() {
  const router = useRouter();

  useLayoutEffect(() => {
    if (checked) return;
    checked = true;
    if (cameFromSite() || hasLoginPending()) return;
    if (isDirectEntryAllowed(location.pathname, location.search)) {
      markFromSite();
      return;
    }
    router.replace(routes.home);
  }, [router]);

  return null;
}
