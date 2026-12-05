'use client';

import { useEffect, useState } from 'react';

import { inviteLink } from '@/entities/friend';
import { copyLink } from '@/shared/lib/clipboard';

export function useInviteCopy(code: string) {
  const [status, setStatus] = useState('');
  const [fallbackShown, setFallbackShown] = useState(false);
  const [field, bindFallback] = useState<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!fallbackShown || !field) return;
    field.focus();
    field.setSelectionRange(0, field.value.length);
  }, [fallbackShown, field]);

  const copy = async () => {
    const copied = await copyLink(inviteLink(code));
    setFallbackShown(!copied);
    setStatus(
      copied
        ? '링크를 복사했어요'
        : '링크를 복사하지 못했어요. 아래 링크를 직접 선택해 복사해 주세요.',
    );
  };

  const url = () => inviteLink(code);

  return { status, fallbackShown, bindFallback, copy, url };
}

export type InviteCopy = ReturnType<typeof useInviteCopy>;
