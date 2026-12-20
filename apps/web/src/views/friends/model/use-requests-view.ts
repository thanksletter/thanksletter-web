'use client';

import { useCallback, useEffect, useState } from 'react';

import { useMounted } from './use-friends';

export type RequestsView = 'requests' | null;

const isRequestsEntry = () =>
  (history.state as { friends?: string } | null)?.friends === 'requests';

export function useRequestsView() {
  const mounted = useMounted();
  const [changed, setView] = useState<RequestsView | undefined>(undefined);
  const restored = mounted && isRequestsEntry() ? 'requests' : null;
  const view = changed === undefined ? restored : changed;

  useEffect(() => {
    const onPop = () => setView(isRequestsEntry() ? 'requests' : null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback(() => {
    setView('requests');
    if (!isRequestsEntry()) history.pushState({ ...history.state, friends: 'requests' }, '');
  }, []);

  const close = useCallback(() => {
    if (isRequestsEntry()) {
      history.back();
      return;
    }
    setView(null);
  }, []);

  const closeIfOpen = useCallback(() => {
    if (view === 'requests') close();
  }, [view, close]);

  return { view, open, close, closeIfOpen };
}
