'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { friendKeys, syncFriends, toneOf } from '@/entities/friend';
import {
  type AcceptedGuestNote,
  acceptGuestNote,
  DELETED_USER,
  noteKeys,
  requestDraft,
} from '@/entities/letter';
import { readUserId, readUserSeq } from '@/entities/user';
import { routes } from '@/shared/config/routes';

type ReplyCallbacks = { onReplied: () => void; onFailed: (error: unknown) => void };

export function useReplyGuestNote(token: string) {
  const router = useRouter();
  const client = useQueryClient();
  const mutation = useMutation({
    gcTime: 0,
    mutationFn: (password: string | null) => acceptGuestNote(token, password),
  });

  const refreshAfterFriend = async () => {
    await syncFriends().catch(() => undefined);
    await Promise.all([
      client.invalidateQueries({ queryKey: friendKeys.noteRecipients(readUserSeq()) }),
      client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), 'received') }),
    ]);
  };

  const writeToSender = ({ senderUserSeq, senderNickname }: AcceptedGuestNote) => {
    requestDraft({
      recipient: {
        name: senderNickname ?? DELETED_USER,
        uid: String(senderUserSeq),
        tone: toneOf(senderUserSeq),
      },
      body: '',
    });
    router.push(routes.write);
  };

  const reply = (password: string | null, { onReplied, onFailed }: ReplyCallbacks) => {
    if (mutation.isPending) return;
    mutation.mutate(password, {
      onSuccess: (accepted) => {
        onReplied();
        writeToSender(accepted);
        void refreshAfterFriend();
      },
      onError: onFailed,
    });
  };

  return { reply, replying: mutation.isPending };
}
