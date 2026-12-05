'use client';

import { useRouter } from 'next/navigation';

import type { LetterPerson } from '@/entities/letter';
import { routes } from '@/shared/config/routes';

import { writeTo } from './write-to';

export function useWriteTo() {
  const router = useRouter();
  return (recipient: LetterPerson) => {
    writeTo(recipient);
    router.push(routes.write);
  };
}
