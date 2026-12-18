import { useEffect, useEffectEvent } from 'react';

export function useScreenResize(handler: () => void, onScroll?: () => void) {
  const onScreenResize = useEffectEvent(handler);
  const onScreenScroll = useEffectEvent(() => onScroll?.());

  useEffect(() => {
    const target = window.visualViewport ?? window;
    const resize = () => onScreenResize();
    const scroll = () => onScreenScroll();
    target.addEventListener('resize', resize);
    target.addEventListener('scroll', scroll);
    return () => {
      target.removeEventListener('resize', resize);
      target.removeEventListener('scroll', scroll);
    };
  }, []);
}
