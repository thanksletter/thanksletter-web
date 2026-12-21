import { useCallback, useEffect, useRef, useState } from 'react';

import { NOTICE_MS } from './constants';

export type Notice = { text: string; detail: string };

const EMPTY_NOTICE: Notice = { text: '', detail: '' };

export function useNotice() {
  const [notice, setNotice] = useState<Notice>(EMPTY_NOTICE);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showNotice = useCallback((text: string, detail = '') => {
    setNotice({ text, detail });
    clearTimeout(timer.current);
    if (text) timer.current = setTimeout(() => setNotice(EMPTY_NOTICE), NOTICE_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { notice, showNotice };
}
