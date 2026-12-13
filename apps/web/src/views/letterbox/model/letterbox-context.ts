'use client';

import { createContext, useContext } from 'react';

import { type LetterboxState } from './use-letterbox';

export const LetterboxContext = createContext<LetterboxState | null>(null);

export function useLetterboxContext() {
  const state = useContext(LetterboxContext);
  if (!state) throw new Error('LetterboxContext 안에서 사용합니다.');
  return state;
}
