'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { receivedQuery } from '@/entities/letter';
import { readUserId } from '@/entities/user';
import { markLetterRead } from '@/features/read-letter';
import { routes } from '@/shared/config/routes';
import { keepSiteMark } from '@/shared/lib/site-history';
import { useGoBack } from '@/shared/lib/use-go-back';

import { type HistoryEntry, readEntry, type Selection, selectionOf, type Tab } from './letterbox';
import { restorable, tabOf, writeTab } from './letterbox-history';
import { useLetterboxHistory } from './use-letterbox-history';

const MOBILE_WIDTH = 600;

type NavigationOptions = {
  refresh: () => void;
  onOpen: () => void;
  onRestore: () => void;
};

export function useLetterboxNavigation({ refresh, onOpen, onRestore }: NavigationOptions) {
  const client = useQueryClient();
  const toast = useToast();
  const read = useMutation({
    mutationFn: markLetterRead,
    onSuccess: () => client.invalidateQueries({ queryKey: receivedQuery(readUserId()).queryKey }),
    onError: (error) => toast.show(readErrorMessage(error)),
  });
  const goBack = useGoBack();
  const initialTab = useSearchParams().get('tab');
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<Tab>(() =>
    typeof readEntry()?.code === 'string'
      ? tabOf(readEntry(), initialTab)
      : tabOf(null, initialTab),
  );
  const [selection, setSelection] = useState<Selection | null>(() => restorable(readEntry()));
  const [mobileView, setMobileView] = useState(() => Boolean(readEntry()?.detail));

  const isMobile = () => Math.round(box?.getBoundingClientRect().width ?? 0) <= MOBILE_WIDTH;

  const open = (next: Selection) => {
    setSelection(next);
    onOpen();
    if (next.kind === 'received') read.mutate(next.code);
    refresh();
    const mobile = isMobile();
    setMobileView(mobile);
    const inDetail = Boolean(readEntry()?.detail);
    const entry = { tab, kind: next.kind, code: next.code, detail: inDetail };
    if (mobile && !inDetail) {
      history.replaceState(keepSiteMark({ tab }), '');
      history.pushState(keepSiteMark({ ...entry, detail: true }), '');
    } else {
      history.replaceState(keepSiteMark(entry), '');
    }
  };

  const selectTab = (next: Tab) => {
    setTab(next);
    writeTab(next);
    setSelection(null);
  };

  const restore = (entry: HistoryEntry) => {
    onRestore();
    setTab(tabOf(entry, new URLSearchParams(location.search).get('tab')));
    setSelection(restorable(entry));
    setMobileView(isMobile());
    refresh();
  };

  useLetterboxHistory(tab, restore);

  const closeDetail = () => {
    const entry = readEntry();
    setSelection(null);
    if (!selectionOf(entry)) return;
    history.replaceState(keepSiteMark({ tab: tabOf(entry, initialTab) }), '');
    if (entry?.detail) history.back();
  };

  const back = () => {
    if (readEntry()?.detail) history.back();
    else goBack(routes.home);
  };

  return {
    setBox,
    tab,
    selection,
    detail: selection !== null && mobileView,
    selectTab,
    open,
    closeDetail,
    back,
  };
}
