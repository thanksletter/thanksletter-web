import { Suspense } from 'react';

import { LetterShell } from './letter-shell';
import { LetterView } from './letter-view';

export function LetterPage() {
  return (
    <Suspense fallback={<LetterShell />}>
      <LetterView />
    </Suspense>
  );
}
