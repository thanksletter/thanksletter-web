'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import {
  noteKeys,
  noteSeqOf,
  removeReceivedNotes,
  removeSentNotes,
  restoreTrashNotes,
} from '@/entities/letter';
import { readUserId } from '@/entities/user';

type MovableBox = 'received' | 'sent';

const REMOVE_NOTES = { received: removeReceivedNotes, sent: removeSentNotes };

export function useMoveToTrash(onChange: () => void, box: MovableBox = 'received') {
  const toast = useToast();
  const client = useQueryClient();
  const refreshBoxes = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), box) }),
      client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), 'trash') }),
    ]);

  const undo = async (code: string) => {
    try {
      await restoreTrashNotes([noteSeqOf(code)]);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    await refreshBoxes();
    onChange();
    toast.show('편지를 편지함으로 되돌렸어요.');
  };

  return async (code: string, onMoved?: () => void) => {
    try {
      await REMOVE_NOTES[box]([noteSeqOf(code)]);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    await refreshBoxes();
    onChange();
    onMoved?.();
    toast.show('편지를 휴지통으로 옮겼어요.', '되돌리기', () => void undo(code));
  };
}
