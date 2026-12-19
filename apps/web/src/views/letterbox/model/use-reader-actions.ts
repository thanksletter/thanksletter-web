'use client';

import { useRouter } from 'next/navigation';

import type { Letter } from '@/entities/letter';
import { useReplyLetter } from '@/features/reply-letter';
import { continueDraft } from '@/features/save-draft';
import { useSaveLetterImage } from '@/features/save-letter-image';
import { requestFriend } from '@/features/send-friend-request';
import { useCopyLetterLink } from '@/features/share-letter';
import { useStopSharing } from '@/features/stop-sharing';
import { useMoveToTrash } from '@/features/trash-letter';
import { routes } from '@/shared/config/routes';

import { type DraftItem, type Selection } from './letterbox';
import { type ReaderAction } from './reader-view';
import type { DialogName } from './use-letter-actions';

type ReaderDeps = {
  current: Letter | DraftItem | null;
  selection: Selection | null;
  received: Letter | null;
  sent: Letter | null;
  refresh: () => void;
  closeDetail: () => void;
  closeMenu: () => void;
  setDialog: (value: DialogName | null) => void;
  info: (text: string) => void;
};

export function useReaderActions(deps: ReaderDeps) {
  const { current, selection, received, sent, refresh, closeDetail, closeMenu, setDialog, info } =
    deps;
  const router = useRouter();
  const replyTo = useReplyLetter();
  const saveImage = useSaveLetterImage();
  const moveToTrash = useMoveToTrash(refresh);
  const sharing = useStopSharing();
  const copyLetterLink = useCopyLetterLink();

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
    } else if (action === 'copy' && sent) {
      void copyLetterLink(sent.code);
    } else if (action === 'stop') {
      setDialog('stop');
    } else if (action === 'reopen' && sent) {
      sharing.reopen(sent.code);
      refresh();
    }
  };

  const addFriend = () => {
    if (!received) return;
    const message = requestFriend(received.from);
    if (message) info(message);
    refresh();
  };

  return { remove, save: () => void save(), act, addFriend };
}
