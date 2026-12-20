import { handOffDraft, type LetterPerson } from '@/entities/letter';

export const writeTo = (recipient: LetterPerson) => handOffDraft({ recipient, body: '' });

export const startNewLetter = () => handOffDraft({ recipient: null, body: '' });
