'use client';

import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { usePrefetchLetterbox } from '../model/use-prefetch-letterbox';
import { SignedInLetterbox } from './signed-in-letterbox';

export function LetterboxBoundary() {
  usePrefetchLetterbox();
  return (
    <AsyncBoundary>
      <SignedInLetterbox />
    </AsyncBoundary>
  );
}
