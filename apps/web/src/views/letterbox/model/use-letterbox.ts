'use client';

import { useMemo, useState } from 'react';

import { readUser } from '@/entities/user';

import { matches, normalize } from './letterbox';
import { buildReaderView, type ReaderAlert } from './reader-view';
import { useItemMenu } from './use-item-menu';
import { type DialogName, useLetterActions } from './use-letter-actions';
import { useDiscardMissing, useLetterDetail } from './use-letter-detail';
import { useLetterboxData } from './use-letterbox-data';
import { useLetterboxNavigation } from './use-letterbox-navigation';
import { useMenus } from './use-menus';

function useLists(data: ReturnType<typeof useLetterboxData>['data']) {
  const [search, setSearch] = useState('');
  const [sentSearch, setSentSearch] = useState('');
  const query = normalize(search);
  const sentQuery = normalize(sentSearch);
  const shown = data.received.filter((letter) => matches(letter.from, letter.body, query));
  const sent = data.sent.filter((letter) => matches(letter.to, letter.body, sentQuery));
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
      total: data.sent.length,
      sent,
      noMatch: data.sent.length > 0 && sent.length === 0,
    },
    remaining: data.unreadCount,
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
  const detail = useLetterDetail({ selection, userName, closeDetail: navigation.closeDetail });
  const { current } = detail;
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
  const reported = current !== null && actions.reported.includes(current.code);
  const reportedOpen = reported && alert !== null;
  useDiscardMissing(detail.missing && !reportedOpen, detail.discard);
  const itemMenu = useItemMenu({
    refresh,
    closeDetailOf: (kind, codes) => {
      if (selection?.kind === kind && codes.includes(selection.code)) {
        navigation.closeDetail();
      }
    },
    closeDetailFrom: (senderSeq) => {
      if (selection?.kind !== 'received') return;
      const opened = current ?? data.received.find((letter) => letter.code === selection.code);
      if (opened?.from.uid === senderSeq) navigation.closeDetail();
    },
  });
  const view = buildReaderView({
    current: reported && !reportedOpen ? null : current,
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
    detail: { failed: detail.failed, retry: detail.retry },
    reader: actions.reader,
    dialogs: actions.dialogs,
    itemMenu,
  };
}

export type LetterboxState = ReturnType<typeof useLetterbox>;
