'use client';

import { useSessionSync } from '@/features/login';

export function SessionSync() {
  useSessionSync();
  return null;
}
