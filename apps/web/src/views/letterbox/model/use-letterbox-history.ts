'use client';

import { useEffect, useEffectEvent } from 'react';

import { type HistoryEntry, readEntry, type Tab } from './letterbox';
import { writeTab } from './letterbox-history';

export function useLetterboxHistory(tab: Tab, restore: (entry: HistoryEntry) => void) {
  const onMount = useEffectEvent(() => {
    if (typeof readEntry()?.code !== 'string') writeTab(tab);
  });

  const onPopState = useEffectEvent((event: PopStateEvent) => restore(event.state as HistoryEntry));

  const onPageShow = useEffectEvent((event: PageTransitionEvent) => {
    if (event.persisted) restore(readEntry());
  });

  useEffect(() => {
    onMount();
    const popState = (event: PopStateEvent) => onPopState(event);
    const pageShow = (event: PageTransitionEvent) => onPageShow(event);
    window.addEventListener('popstate', popState);
    window.addEventListener('pageshow', pageShow);
    return () => {
      window.removeEventListener('popstate', popState);
      window.removeEventListener('pageshow', pageShow);
    };
  }, []);
}
