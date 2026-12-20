'use client';

import { useRouter } from 'next/navigation';

import { type LetterPerson, requestDraft } from '@/entities/letter';
import { routes } from '@/shared/config/routes';

export function useReplyLetter() {
  const router = useRouter();
  return (recipient: LetterPerson) => {
    requestDraft({ recipient, body: '' });
    router.push(routes.write);
  };
}
