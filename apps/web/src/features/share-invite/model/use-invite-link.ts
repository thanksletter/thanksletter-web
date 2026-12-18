'use client';

import { useEffect, useState } from 'react';

import { inviteLink } from '@/entities/friend';
import { copyLink } from '@/shared/lib/clipboard';

const COPIED = '링크를 복사했어요. 친구에게 보내 주세요.';
const COPY_FAILED = '링크를 복사하지 못했어요. 아래 링크를 직접 선택해 복사해 주세요.';

export function useInviteLink(code: string | null) {
  const [notice, setNotice] = useState('');
  const [fallbackShown, setFallbackShown] = useState(false);
  const [field, bindFallback] = useState<HTMLInputElement | null>(null);
  const url = code === null ? '' : inviteLink(code);

  useEffect(() => {
    if (!fallbackShown || !field) return;
    field.focus();
    field.setSelectionRange(0, field.value.length);
  }, [fallbackShown, field]);

  const reset = () => {
    setNotice('');
    setFallbackShown(false);
  };

  const copy = async () => {
    const copied = await copyLink(url);
    setFallbackShown(!copied);
    setNotice(copied ? COPIED : COPY_FAILED);
  };

  return {
    url,
    display: url.replace(/^https?:\/\//, ''),
    notice,
    fallbackShown,
    bindFallback,
    reset,
    copy,
  };
}

export type InviteLinkState = ReturnType<typeof useInviteLink>;
