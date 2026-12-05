'use client';

import { Suspense } from 'react';

import { useSignInGuard } from '../model/use-sign-in-guard';
import { LetterboxScreen } from './letterbox-screen';

export function LetterboxPage() {
  const signedIn = useSignInGuard();
  return (
    <Suspense>
      <LetterboxScreen signedIn={signedIn} />
    </Suspense>
  );
}
