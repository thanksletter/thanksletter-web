'use client';

import { useMemo, useState } from 'react';

import { collectReceived, isRead } from '@/entities/letter';
import { readUserId } from '@/entities/user';

import { collectAll } from './letterbox';

export function useLetterboxData() {
  const [version, setVersion] = useState(0);
  const [unread] = useState(
    () =>
      new Set(
        collectReceived(readUserId)
          .filter((letter) => !isRead(letter.code))
          .map((letter) => letter.code),
      ),
  );
  const data = useMemo(() => (version >= 0 ? collectAll() : collectAll()), [version]);
  const refresh = () => setVersion((value) => value + 1);
  return { data, version, unread, refresh };
}
