'use client';

import { useLetterLookup } from '../../model/use-letter-lookup';
import { LetterMissingState } from '../closed-state/letter-missing-state';
import { LinkClosedState } from '../closed-state/link-closed-state';
import { LetterReader } from './letter-reader';

export function LetterContent() {
  const lookup = useLetterLookup();
  if (lookup.state === 'missing') return <LetterMissingState />;
  if (lookup.state === 'closed') return <LinkClosedState />;
  return (
    <LetterReader
      key={`${lookup.letter.code}-${lookup.action ?? ''}`}
      letter={lookup.letter}
      action={lookup.action}
    />
  );
}
