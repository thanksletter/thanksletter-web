import { useCallback, useEffect, useRef, useState } from 'react';

import { NOTICE_MS } from './constants';

export function useNotice() {
  const [notice, setNotice] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    clearTimeout(timer.current);
    if (message) timer.current = setTimeout(() => setNotice(''), NOTICE_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { notice, showNotice };
}
