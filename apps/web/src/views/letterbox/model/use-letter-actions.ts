'use client';

import { type Letter } from '@/entities/letter';

import { type DraftItem, type Selection } from './letterbox';
import { type ReaderAlert } from './reader-view';
import { useLetterDialogs } from './use-letter-dialogs';
import { useReaderActions } from './use-reader-actions';

export type DialogName = 'stop' | 'block' | 'report';

export type DialogState = {
  dialog: DialogName | null;
  setDialog: (value: DialogName | null) => void;
  setAlert: (value: ReaderAlert | null) => void;
};

type ActionOptions = DialogState & {
  current: Letter | DraftItem | null;
  selection: Selection | null;
  refresh: () => void;
  closeDetail: () => void;
  closeMenu: () => void;
};

export function useLetterActions({
  current,
  selection,
  refresh,
  closeDetail,
  closeMenu,
  dialog,
  setDialog,
  setAlert,
}: ActionOptions) {
  const received = selection?.kind === 'received' ? (current as Letter | null) : null;
  const sent = selection?.kind === 'sent' ? (current as Letter | null) : null;
  const info = (text: string) => setAlert({ text, kind: 'info' });
  const reader = useReaderActions({
    current,
    selection,
    received,
    sent,
    refresh,
    closeDetail,
    closeMenu,
    setDialog,
    info,
  });
  const { reported, openDialog, dialogs } = useLetterDialogs({
    dialog,
    setDialog,
    setAlert,
    received,
    sent,
    refresh,
    closeMenu,
    info,
  });

  return { reported, reader: { ...reader, openDialog }, dialogs };
}
