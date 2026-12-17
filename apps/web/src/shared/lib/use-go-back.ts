'use client';

import { useRouter } from 'next/navigation';

export function useGoBack() {
  const router = useRouter();
  return (parent = '/') => {
    router.replace(parent);
  };
}
