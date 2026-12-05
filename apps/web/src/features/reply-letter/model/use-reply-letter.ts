'use client';

import { useRouter } from 'next/navigation';

import { handOffDraft, type LetterPerson } from '@/entities/letter';
import { routes } from '@/shared/config/routes';

export function useReplyLetter() {
  const router = useRouter();
  return (recipient: LetterPerson) => {
    handOffDraft({ recipient, body: '' });
    router.push(routes.write);
  };
}
