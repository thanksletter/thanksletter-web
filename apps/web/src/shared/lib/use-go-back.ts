'use client';

import { useRouter } from 'next/navigation';

import { cameFromSite, inPageEntry } from './site-history';

export function useGoBack() {
  const router = useRouter();
  return (fallback = '/') => {
    if (inPageEntry() || (history.length > 1 && cameFromSite())) router.back();
    else router.replace(fallback);
  };
}
