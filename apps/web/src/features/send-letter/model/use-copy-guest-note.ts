'use client';

import { useToast } from '@thanksletter/ui/toast';

import { copyLink } from '@/shared/lib/clipboard';

export function useCopyGuestNote() {
  const toast = useToast();
  return async (text: string, copiedMessage: string) => {
    const copied = await copyLink(text);
    toast.show(copied ? copiedMessage : '복사하지 못했어요. 다시 시도해 주세요.');
  };
}
