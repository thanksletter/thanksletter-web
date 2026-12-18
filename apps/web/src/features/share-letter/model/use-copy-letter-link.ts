'use client';

import { useToast } from '@thanksletter/ui/toast';

import { routes } from '@/shared/config/routes';
import { copyLink } from '@/shared/lib/clipboard';

export function letterLink(code: string) {
  return new URL(`${routes.letter}?code=${code}`, location.origin).href;
}

export function useCopyLetterLink() {
  const toast = useToast();
  return async (code: string) => {
    const copied = await copyLink(letterLink(code));
    toast.show(
      copied ? '편지 링크를 복사했어요.' : '링크를 복사하지 못했어요. 다시 시도해 주세요.',
    );
  };
}
