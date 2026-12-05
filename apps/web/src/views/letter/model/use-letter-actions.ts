import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { friendAddView } from '@/entities/friend';
import { isMine, isSentLetter, type Letter } from '@/entities/letter';
import { isSignedIn, readUserId } from '@/entities/user';
import { blockLetterSender } from '@/features/block-user';
import { keepLetter, useKeepLetter } from '@/features/keep-letter';
import { returnAfterLogin } from '@/features/login';
import { markLetterOpened } from '@/features/read-letter';
import { useReplyLetter } from '@/features/reply-letter';
import { useReport } from '@/features/report';
import { requestFriend } from '@/features/send-friend-request';
import { routes } from '@/shared/config/routes';

type AccountAction = 'keep' | 'reply' | 'friend';

export type LetterDialog = 'block' | 'report' | null;

export function useLetterActions(letter: Letter, action: string | null) {
  const router = useRouter();
  const replyTo = useReplyLetter();
  const handled = useRef(false);
  const [notice, setNotice] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const keeper = useKeepLetter(letter.code);
  const [blocked, setBlocked] = useState(false);
  const [reported, setReported] = useState(false);
  const [friend, setFriend] = useState(() => friendAddView(letter.from));
  const [dialog, setDialog] = useState<LetterDialog>(null);
  const report = useReport();

  function requireAccount(next: AccountAction) {
    if (!isSignedIn()) {
      const back = `${routes.letter}?code=${letter.code}&action=${next}`;
      returnAfterLogin(new URL(back, location.href).href);
      router.push(routes.login);
      return false;
    }
    if (!isMine(letter.to, readUserId)) {
      setMismatch(true);
      return false;
    }
    return true;
  }

  function keep() {
    if (!requireAccount('keep')) return;
    setNotice(keeper.keep());
  }

  function reply() {
    if (!requireAccount('reply')) return;
    keepLetter(letter.code);
    replyTo(letter.from);
  }

  function addFriend() {
    if (!requireAccount('friend')) return;
    const message = requestFriend(letter.from);
    if (!message) return;
    setFriend(friendAddView(letter.from));
    setNotice(message);
  }

  function confirmBlock() {
    const message = blockLetterSender(letter);
    setDialog(null);
    setBlocked(true);
    setNotice(message);
  }

  function confirmReport() {
    setDialog(null);
    setReported(true);
    setNotice(report.submit());
  }

  const onArrive = useEffectEvent(() => {
    if (isSentLetter(letter.code) && !isMine(letter.from, readUserId)) markLetterOpened(letter);
    if (action === 'keep') keep();
    if (action === 'reply') reply();
    if (action === 'friend') addFriend();
  });

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    onArrive();
  }, []);

  return {
    notice,
    mismatch,
    kept: keeper.kept,
    blocked,
    reported,
    friend,
    dialog,
    reason: report.reason,
    setReason: report.setReason,
    keep,
    reply,
    addFriend,
    openDialog: setDialog,
    closeDialog: () => setDialog(null),
    confirmBlock,
    confirmReport,
  };
}
