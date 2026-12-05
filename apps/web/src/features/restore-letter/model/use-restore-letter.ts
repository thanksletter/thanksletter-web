'use client';

import { useToast } from '@thanksletter/ui/toast';

import { restoreLetter } from '@/entities/letter';

export function useRestoreLetter(onRestored: () => void) {
  const toast = useToast();
  return (code: string) => {
    restoreLetter(code);
    onRestored();
    toast.show('편지를 편지함으로 되돌렸어요.');
  };
}
