'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { routes } from '@/shared/config/routes';

const SUSPEND_GUARDED: string[] = [
  routes.write,
  routes.letterbox,
  routes.friends,
  routes.rolling,
  routes.account,
  routes.verify,
];

export function useSuspensionGuard(suspended: boolean) {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (!suspended || pathname.startsWith(routes.suspended)) return;
    if (SUSPEND_GUARDED.some((prefix) => pathname.startsWith(prefix))) {
      router.replace(routes.suspended);
    }
  }, [suspended, pathname, router]);
}
