import type { LetterPerson } from '@/entities/letter';

import { signOf } from './text-limit';

export type LetterContent = {
  recipient: string | null;
  body: string;
  sign: string;
  photos: string[];
};

type LetterFields = {
  recipient: LetterPerson | null;
  body?: string;
  sign?: string;
  photos?: string[];
};

export const contentOf = (letter: LetterFields, userName: string): LetterContent => ({
  recipient: letter.recipient ? (letter.recipient.uid ?? letter.recipient.name) : null,
  body: letter.body ?? '',
  sign: signOf(letter.sign, userName),
  photos: letter.photos ?? [],
});

export const isChanged = (current: LetterContent, base: LetterContent) =>
  current.recipient !== base.recipient ||
  current.body.trim() !== base.body.trim() ||
  current.sign !== base.sign ||
  current.photos.length !== base.photos.length ||
  current.photos.some((url, index) => url !== base.photos[index]);
