import { useCallback, useRef } from 'react';

import { copyLink } from '@/shared/lib/clipboard';

import { shareMessage, shareQuery, type ShareTarget } from './share-link';

export function useShareLink(target: ShareTarget, notify: (text: string) => void) {
  const fieldRef = useRef<HTMLInputElement>(null);

  async function copy() {
    const link = new URL(shareQuery(target), location.href).href;
    const copied = await copyLink(link, fieldRef.current, { hideOnBlur: true });
    notify(copied ? shareMessage(target) : '링크를 복사하지 못했어요.');
  }

  const bindField = useCallback((node: HTMLInputElement | null) => {
    fieldRef.current = node;
  }, []);

  return { bindField, copy: () => void copy() };
}
