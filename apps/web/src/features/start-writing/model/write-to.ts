import { type LetterPerson, requestDraft } from '@/entities/letter';

export const writeTo = (recipient: LetterPerson) => requestDraft({ recipient, body: '' });

export const startNewLetter = () => requestDraft({ recipient: null, body: '' });
