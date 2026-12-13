import { type Letter, markOpened, markRead } from '@/entities/letter';

export const markLetterRead = (code: string) => markRead(code);

export const markLetterOpened = (letter: Letter) => markOpened(letter);
