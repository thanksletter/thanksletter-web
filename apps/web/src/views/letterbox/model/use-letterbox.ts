'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cachedSenderOf } from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';

import { emptyText, localEmptyText, matches, normalize } from './letterbox';
import { buildReaderView, type ReaderAlert } from './reader-view';
import { useGuestLink } from './use-guest-link';
import { useItemMenu } from './use-item-menu';
import { type DialogName, useLetterActions } from './use-letter-actions';
import { useDiscardMissing, useLetterDetail } from './use-letter-detail';
import { useLetterSearch } from './use-letter-search';
import { useLetterboxData } from './use-letterbox-data';
import { useLetterboxNavigation } from './use-letterbox-navigation';
import { useMenus } from './use-menus';

type LetterboxData = ReturnType<typeof useLetterboxData>;

type BlockedSenders = { code: string; senders: string[] };

type SearchStatus = { loading: boolean; failed: boolean; retry: () => void };

const SERVER_PLACEHOLDER = '이름이나 내용으로 찾기';
const LOCAL_PLACEHOLDER = '이름이나 편지 앞부분으로 찾기';

function useLists({ data, pages, sentPages }: LetterboxData) {
  const [search, setSearch] = useState('');
  const [sentSearch, setSentSearch] = useState('');
  const found = useLetterSearch(search, sentSearch);
  const local = found.unsupported;
  const query = local ? normalize(search) : '';
  const sentQuery = local ? normalize(sentSearch) : '';
  const shown = found.received.active
    ? found.received.letters
    : data.received.filter((letter) => matches(letter.from, letter.body, query));
  const sent = found.sent.active
    ? found.sent.letters
    : data.sent.filter((letter) => matches(letter.to, letter.body, sentQuery));
  const textOf = local ? localEmptyText : emptyText;
  const statusOf = (state: SearchStatus) => ({
    loading: state.loading,
    failed: state.failed,
    retry: state.retry,
  });
  return {
    received: {
      search,
      setSearch,
      placeholder: local ? LOCAL_PLACEHOLDER : SERVER_PLACEHOLDER,
      total: data.received.length,
      fresh: found.received.loading ? [] : shown.filter((letter) => letter.fresh),
      past: found.received.loading ? [] : shown.filter((letter) => !letter.fresh),
      noMatch: found.received.active
        ? found.received.done && shown.length === 0
        : data.received.length > 0 && shown.length === 0,
      emptyText: textOf(search),
      status: statusOf(found.received),
      pages: found.received.active ? found.received.pages : pages,
      requests: data.requests,
    },
    sent: {
      search: sentSearch,
      setSearch: setSentSearch,
      placeholder: local ? LOCAL_PLACEHOLDER : SERVER_PLACEHOLDER,
      total: data.sent.length,
      sent: found.sent.loading ? [] : sent,
      noMatch: found.sent.active
        ? found.sent.done && sent.length === 0
        : data.sent.length > 0 && sent.length === 0,
      emptyText: textOf(sentSearch),
      status: statusOf(found.sent),
      pages: found.sent.active ? found.sent.pages : sentPages,
    },
    remaining: data.unreadCount,
    trashCount: data.trashCount,
    trashMore: data.trashMore,
  };
}

export function useLetterbox() {
  const letterbox = useLetterboxData();
  const { pages, sentPages, refresh } = letterbox;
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
  const [blockedFrom, setBlockedFrom] = useState<BlockedSenders | null>(null);
  const blockedSender =
    selection?.kind === 'received' &&
    blockedFrom?.code === selection.code &&
    current?.from.uid !== undefined &&
    blockedFrom.senders.includes(current.from.uid);
  const { closeDetail } = navigation;
  const blockedResolved =
    blockedFrom !== null && (selection?.code !== blockedFrom.code || current !== null);
  if (blockedResolved && !blockedSender) setBlockedFrom(null);
  useEffect(() => {
    if (blockedSender) closeDetail();
  }, [blockedSender, closeDetail]);
  const opened = useRef({ selection, current });
  useEffect(() => {
    opened.current = { selection, current };
  }, [selection, current]);
  const reported = current !== null && actions.reported.includes(current.code);
  const reportedOpen = reported && alert !== null;
  useDiscardMissing(detail.missing && !reportedOpen, detail.discard);
  const lists = useLists(letterbox);
  const guestLink = useGuestLink();
  const client = useQueryClient();
  const itemMenu = useItemMenu({
    refresh,
    closeDetailOf: (kind, codes) => {
      if (selection?.kind === kind && codes.includes(selection.code)) {
        navigation.closeDetail();
      }
    },
    closeDetailFrom: (senderSeq) => {
      const latest = opened.current;
      if (latest.selection?.kind !== 'received') return;
      const { code } = latest.selection;
      const sender = latest.current?.from.uid ?? cachedSenderOf(client, readUserId(), code);
      if (sender === senderSeq) navigation.closeDetail();
      if (sender !== undefined) return;
      setBlockedFrom((previous) => ({
        code,
        senders: previous?.code === code ? [...previous.senders, senderSeq] : [senderSeq],
      }));
    },
  });
  const view = buildReaderView({
    current: blockedSender || (reported && !reportedOpen) ? null : current,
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
    lists,
    currentCode: view?.code,
    view,
    detail: { failed: detail.failed, retry: detail.retry },
    reader: actions.reader,
    dialogs: actions.dialogs,
    itemMenu,
    guestLink,
  };
}

export type LetterboxState = ReturnType<typeof useLetterbox>;
