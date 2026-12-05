import { useEffect, useEffectEvent } from 'react';

export function useScreenResize(handler: () => void) {
  const onScreenResize = useEffectEvent(handler);

  useEffect(() => {
    const target = window.visualViewport ?? window;
    const listener = () => onScreenResize();
    target.addEventListener('resize', listener);
    return () => target.removeEventListener('resize', listener);
  }, []);
}
