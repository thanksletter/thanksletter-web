'use client';

import type { Letter } from '@/entities/letter';
import { useReplyLetter } from '@/features/reply-letter';
import { useSaveLetterImage } from '@/features/save-letter-image';
import { useMoveToTrash } from '@/features/trash-letter';

import { type ReaderAction } from './reader-view';

type ReaderDeps = {
  received: Letter | null;
  refresh: () => void;
  closeDetail: () => void;
  closeMenu: () => void;
};

export function useReaderActions(deps: ReaderDeps) {
  const { received, refresh, closeDetail, closeMenu } = deps;
  const replyTo = useReplyLetter();
  const saveImage = useSaveLetterImage();
  const moveToTrash = useMoveToTrash(refresh);

  const remove = () => {
    if (!received) return;
    closeMenu();
    void moveToTrash(received.code, closeDetail);
  };

  const save = async () => {
    closeMenu();
    if (!received) return;
    await saveImage(received);
  };

  const act = (action: ReaderAction) => {
    if (action === 'reply' && received) {
      replyTo(received.from);
    }
  };

  return { remove, save: () => void save(), act };
}
