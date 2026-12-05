import { useState } from 'react';

import { keepReceived } from '@/entities/letter';

export const keepLetter = (code: string) => keepReceived(code);

export function useKeepLetter(code: string) {
  const [kept, setKept] = useState(false);
  return {
    kept,
    keep: () => {
      keepLetter(code);
      setKept(true);
      return '편지함에 보관했어요.';
    },
  };
}
