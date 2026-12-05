import { createContext, use } from 'react';

import type { Composer } from './use-composer';

export const ComposerContext = createContext<Composer | null>(null);

export function useComposerContext() {
  const composer = use(ComposerContext);
  if (!composer) throw new Error('ComposerContext is missing');
  return composer;
}
