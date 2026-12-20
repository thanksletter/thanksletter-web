import { type Letter, markOpened } from '@/entities/letter';
import { http } from '@/shared/api/api-client';

export const markLetterRead = (code: string) => http.post(`/api/notes/${code}/read`);

export const markLetterUnread = (code: string) => http.post(`/api/notes/${code}/unread`);

export const markLetterOpened = (letter: Letter) => markOpened(letter);
