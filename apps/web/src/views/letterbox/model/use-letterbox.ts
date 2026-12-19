'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { fetchReceivedLetter, fetchSentLetter, noteKeys } from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';

import { findLetter, matches, normalize } from './letterbox';
import { buildReaderView, type ReaderAlert } from './reader-view';
import { useItemMenu } from './use-item-menu';
import { type DialogName, useLetterActions } from './use-letter-actions';
import { useLetterboxData } from './use-letterbox-data';
import { useLetterboxNavigation } from './use-letterbox-navigation';
import { useMenus } from './use-menus';

function useLists(data: ReturnType<typeof useLetterboxData>['data']) {
  const [search, setSearch] = useState('');
  const [sentSearch, setSentSearch] = useState('');
  const query = normalize(search);
  const sentQuery = normalize(sentSearch);
  const shown = data.received.filter((letter) => matches(letter.from, letter.body, query));
  const drafts = data.drafts.filter((draft) => matches(draft.recipient, draft.body, sentQuery));
  const sent = data.sent.filter((letter) => matches(letter.to, letter.body, sentQuery));
  const sentTotal = data.drafts.length + data.sent.length;
  return {
    received: {
      search,
      setSearch,
      total: data.received.length,
      fresh: shown.filter((letter) => letter.fresh),
      past: shown.filter((letter) => !letter.fresh),
      noMatch: data.received.length > 0 && shown.length === 0,
      requests: data.requests,
    },
    sent: {
      search: sentSearch,
      setSearch: setSentSearch,
      total: sentTotal,
      drafts,
      sent,
      noMatch: sentTotal > 0 && drafts.length + sent.length === 0,
    },
    remaining: data.received.filter((letter) => letter.status === 'unread').length,
    trashCount: data.trashCount,
    trashMore: data.trashMore,
  };
}

export function useLetterbox() {
  const { data, pages, sentPages, refresh } = useLetterboxData();
  const menus = useMenus();
  const userName = useMemo(() => readUser().name, []);
  const [alert, setAlert] = useState<ReaderAlert | null>(null);
  const [dialog, setDialog] = useState<DialogName | null>(null);
  const navigation = useLetterboxNavigation({
    refresh,
    onOpen: () => {
      setAlert(null);
      menus.letter.setOpen(false);
    },
    onRestore: () => {
      setAlert(null);
      setDialog(null);
      menus.closeAll();
    },
  });
  const selection = navigation.selection;
  const detailSelection = selection && selection.kind !== 'draft' ? selection : null;
  const detailKind = detailSelection?.kind ?? null;
  const code = detailSelection?.code ?? '';
  const detail = useQuery({
    queryKey: noteKeys.detail(readUserId(), detailKind, code, userName),
    enabled: Boolean(code),
    queryFn: ({ signal }) =>
      detailKind === 'sent'
        ? fetchSentLetter(code, userName, signal)
        : fetchReceivedLetter(code, userName, signal),
    throwOnError: true,
  });
  const current = code
    ? (detail.data ?? null)
    : findLetter(navigation.selection, data.sent, data.drafts);
  const actions = useLetterActions({
    current,
    selection: navigation.selection,
    refresh,
    closeDetail: navigation.closeDetail,
    closeMenu: () => menus.letter.setOpen(false),
    dialog,
    setDialog,
    setAlert,
  });
  const itemMenu = useItemMenu({
    refresh,
    closeDetailOf: (codes) => {
      if (selection?.kind === 'received' && codes.includes(selection.code)) {
        navigation.closeDetail();
      }
    },
  });
  const view = buildReaderView({
    current,
    selection: navigation.selection,
    alert,
    reported: actions.reported,
    userName,
  });

  return {
    navigation,
    menus,
    pages,
    sentPages,
    lists: useLists(data),
    currentCode: view?.code,
    view,
    reader: actions.reader,
    dialogs: actions.dialogs,
    itemMenu,
  };
}

export type LetterboxState = ReturnType<typeof useLetterbox>;
