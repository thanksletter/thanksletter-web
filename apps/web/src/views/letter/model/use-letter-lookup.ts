import { useSearchParams } from 'next/navigation';

import { isClosed, type Letter, readLetter } from '@/entities/letter';

export type LetterLookup =
  | { state: 'missing' }
  | { state: 'closed' }
  | { state: 'open'; letter: Letter; action: string | null };

export function useLetterLookup(): LetterLookup {
  const params = useSearchParams();
  const letter = readLetter(params.get('code') ?? '');
  if (!letter) return { state: 'missing' };
  if (isClosed(letter.code)) return { state: 'closed' };
  return { state: 'open', letter, action: params.get('action') };
}
