import type { LetterPerson } from '@/entities/letter';

export type Step = 'recipient' | 'body' | 'sent';

export type Mode = 'pick' | 'direct';

export type Recipient = LetterPerson;

export type PhotoStatus = 'loading' | 'done' | 'failed';

export type Photo = { id: number; url: string; status: PhotoStatus };

export type SaveState = 'idle' | 'saving' | 'saved' | 'failed';
