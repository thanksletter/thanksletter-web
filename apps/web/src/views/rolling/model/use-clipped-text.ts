import { useLayoutEffect, useRef, useState } from 'react';

export function useClippedText<T extends HTMLElement>(layout: string) {
  const ref = useRef<T>(null);
  const [clipped, setClipped] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (node) setClipped(node.scrollHeight > node.clientHeight + 1);
  }, [layout]);

  return { ref, clipped };
}
