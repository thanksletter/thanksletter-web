'use client';

import { useMounted } from '../model/use-mounted';
import { LetterContent } from './letter-reader/letter-content';
import { LetterShell } from './letter-shell';

export function LetterView() {
  const mounted = useMounted();
  return <LetterShell>{mounted ? <LetterContent /> : null}</LetterShell>;
}
