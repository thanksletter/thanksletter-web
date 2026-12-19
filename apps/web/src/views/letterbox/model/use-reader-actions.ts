'use client';

import { useRouter } from 'next/navigation';

import type { Letter } from '@/entities/letter';
import { useReplyLetter } from '@/features/reply-letter';
import { continueDraft } from '@/features/save-draft';
import { useSaveLetterImage } from '@/features/save-letter-image';
import { useMoveToTrash } from '@/features/trash-letter';
import { routes } from '@/shared/config/routes';

import { type DraftItem, type Selection } from './letterbox';
import { type ReaderAction } from './reader-view';

type ReaderDeps = {
  current: Letter | DraftItem | null;
  selection: Selection | null;
  received: Letter | null;
  refresh: () => void;
  closeDetail: () => void;
  closeMenu: () => void;
};

export function useReaderActions(deps: ReaderDeps) {
  const { current, selection, received, refresh, closeDetail, closeMenu } = deps;
  const router = useRouter();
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
    } else if (action === 'continue' && selection?.kind === 'draft' && current) {
      continueDraft(current as DraftItem);
      router.push(routes.write);
    }
  };

  return { remove, save: () => void save(), act };
}
