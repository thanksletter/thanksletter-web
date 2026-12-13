'use client';

import { useToast } from '@thanksletter/ui/toast';

import { restoreLetter, trashLetter } from '@/entities/letter';

export function useMoveToTrash(onChange: () => void) {
  const toast = useToast();
  return (code: string, onMoved?: () => void) => {
    trashLetter(code);
    onChange();
    onMoved?.();
    toast.show('편지를 휴지통으로 옮겼어요.', '되돌리기', () => {
      restoreLetter(code);
      onChange();
      toast.show('편지를 편지함으로 되돌렸어요.');
    });
  };
}
