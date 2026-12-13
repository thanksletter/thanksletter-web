import { useState } from 'react';

export function useDialog<T extends string>() {
  const [current, setCurrent] = useState<T | null>(null);
  const [opened, setOpened] = useState(0);
  return {
    current,
    opened,
    open: (name: T) => {
      setCurrent(name);
      setOpened((count) => count + 1);
    },
    close: () => setCurrent(null),
  };
}
