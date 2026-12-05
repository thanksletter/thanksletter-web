import { useRouter } from 'next/navigation';

import { isVerified } from '@/entities/user';
import { discardDraft, finishDraft } from '@/features/save-draft';
import type { LetterSender } from '@/features/send-letter';
import type { LetterShare } from '@/features/share-letter';
import { routes } from '@/shared/config/routes';

import type { Recipient, Step } from './types';
import type { Autosave } from './use-autosave';

const VERIFY_FOR_SEND = `${routes.verify}?from=send`;

type ComposerDraft = { recipient: Recipient | null; body: string; sign: string; photos: string[] };

type SendDeps = {
  ready: boolean;
  draft: ComposerDraft;
  userName: string;
  chosen: Recipient | null;
  autosave: Autosave;
  sender: LetterSender;
  share: LetterShare;
  setStep: (next: Step) => void;
};

export function useComposerSend(deps: SendDeps) {
  const { ready, draft, userName, chosen, autosave, sender, share, setStep } = deps;
  const router = useRouter();

  function finish() {
    if (!ready) return;
    autosave.cancelSave();
    finishDraft(draft);
    if (!isVerified()) {
      router.push(VERIFY_FOR_SEND);
      return;
    }
    sender.openConfirm();
  }

  function sendLetter() {
    if (sender.sending || !ready || !chosen) return;
    if (!isVerified()) {
      sender.setConfirmOpen(false);
      router.push(VERIFY_FOR_SEND);
      return;
    }
    const input = {
      userName,
      sign: draft.sign,
      to: chosen,
      body: draft.body,
      photos: draft.photos,
    };
    sender.send(input, () => {
      share.reset();
      autosave.cancelSave();
      discardDraft();
      setStep('sent');
    });
  }

  return { finish, sendLetter };
}
