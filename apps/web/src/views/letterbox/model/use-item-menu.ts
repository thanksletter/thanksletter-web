'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { block, blockUser } from '@/entities/friend';
import {
  fetchSentLetter,
  type Letter,
  noteKeys,
  receivedSeqsFrom,
  removeReceivedNotes,
} from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';
import { markLetterRead, markLetterUnread } from '@/features/read-letter';
import { useSaveLetterImage } from '@/features/save-letter-image';
import { useMoveToTrash } from '@/features/trash-letter';
import { today } from '@/shared/lib/date';

import type { LetterKind } from './letterbox';

export type ItemAction = 'remove' | 'read' | 'unread' | 'block';

export type ItemPending = { action: ItemAction; letter: Letter };

type ItemMenuDeps = {
  refresh: () => void;
  closeDetailOf: (kind: LetterKind, codes: string[]) => void;
};

export function useItemMenu({ refresh, closeDetailOf }: ItemMenuDeps) {
  const toast = useToast();
  const client = useQueryClient();
  const moveToTrash = useMoveToTrash(refresh);
  const saveImage = useSaveLetterImage();
  const [openCode, setOpenCode] = useState<string | null>(null);
  const [pending, setPending] = useState<ItemPending | null>(null);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const onDocumentClick = useEffectEvent((event: globalThis.MouseEvent) => {
    if (!wrapRef.current?.contains(event.target as Node)) setOpenCode(null);
  });
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') setOpenCode(null);
  });

  useEffect(() => {
    if (!openCode) return;
    const click = (event: globalThis.MouseEvent) => onDocumentClick(event);
    const keyDown = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener('click', click);
    const dismiss = () => setOpenCode(null);
    document.addEventListener('keydown', keyDown);
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', keyDown);
    };
  }, [openCode]);

  const refreshBoxes = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), 'received') }),
      client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), 'trash') }),
    ]);

  const choose = (action: ItemAction, letter: Letter) => {
    setOpenCode(null);
    setPending({ action, letter });
  };

  const saveSent = async (letter: Letter) => {
    setOpenCode(null);
    try {
      const signal = new AbortController().signal;
      await saveImage(await fetchSentLetter(letter.code, readUser().name, signal));
    } catch (error) {
      toast.show(readErrorMessage(error));
    }
  };

  const blockSender = async (letter: Letter, senderSeq: string) => {
    await blockUser(senderSeq);
    block({ id: senderSeq, name: letter.from.name, uid: senderSeq, date: today() });
    const seqs = await receivedSeqsFrom(senderSeq);
    if (seqs.length > 0) await removeReceivedNotes(seqs);
    await refreshBoxes();
    refresh();
    closeDetailOf('received', seqs.map(String));
    return seqs.length;
  };

  const run = async (item: ItemPending) => {
    const { action, letter } = item;
    if (action === 'remove') {
      await moveToTrash(letter.code, () => closeDetailOf('received', [letter.code]));
      return;
    }
    if (action === 'read') {
      await markLetterRead(letter.code);
      await refreshBoxes();
      toast.show('편지를 읽음으로 표시했어요.');
      return;
    }
    if (action === 'unread') {
      await markLetterUnread(letter.code);
      await refreshBoxes();
      toast.show('편지를 안 읽음으로 표시했어요.');
      return;
    }
    const senderSeq = letter.from.uid;
    if (!senderSeq) return;
    const moved = await blockSender(letter, senderSeq);
    toast.show(`${letter.from.name} 님을 차단했어요. 편지 ${moved}통을 휴지통으로 옮겼어요.`);
  };

  const confirm = async () => {
    if (!pending || busy) return;
    setBusy(true);
    try {
      await run(pending);
    } catch (error) {
      toast.show(readErrorMessage(error));
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  return {
    openCode,
    wrapRef,
    open: (code: string) => setOpenCode(code),
    choose,
    saveSent: (letter: Letter) => void saveSent(letter),
    pending,
    busy,
    close: () => {
      if (!busy) setPending(null);
    },
    confirm: () => void confirm(),
  };
}

export type ItemMenu = ReturnType<typeof useItemMenu>;
