import type { Letter } from './letter';

export type LetterCardData = {
  date: string;
  to: string;
  body: string;
  sign: string;
  photos: string[];
};

export type LetterCardClasses = {
  card: string;
  date: string;
  to: string;
  body: string;
  sign: string;
  photos: string;
  photo: string;
};

export const letterCardOf = (letter: Letter): LetterCardData => ({
  date: letter.date,
  to: `${letter.to.name}에게`,
  body: letter.body,
  sign: `${letter.sign ?? letter.from.name} 드림`,
  photos: letter.photos ?? [],
});
