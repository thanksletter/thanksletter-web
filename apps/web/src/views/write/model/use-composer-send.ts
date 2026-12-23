import { clearDraft } from '@/entities/letter';
import type { GuestNoteSender, LetterSender } from '@/features/send-letter';

import type { Recipient, Step } from './types';
import type { LocalDraft } from './use-local-draft';

type ComposerDraft = {
  recipient: Recipient | null;
  body: string;
  sign: string;
  photos: string[];
  photoFileIds?: Record<string, string>;
  draftId: string;
};

type SendDeps = {
  ready: boolean;
  draft: ComposerDraft;
  chosen: Recipient | null;
  localDraft: LocalDraft;
  sender: LetterSender;
  guest: GuestNoteSender;
  setStep: (next: Step) => void;
};

export function useComposerSend(deps: SendDeps) {
  const { ready, draft, chosen, localDraft, sender, guest, setStep } = deps;

  function finishSending() {
    localDraft.stop();
    clearDraft();
    setStep('sent');
  }

  function confirmSend() {
    if (!ready) return;
    sender.openConfirm();
  }

  function sendLetter() {
    if (sender.sending || !ready || !chosen) return;
    const input = {
      sign: draft.sign,
      to: chosen,
      draftId: draft.draftId,
      body: draft.body,
      photos: draft.photos,
      photoFileIds: draft.photoFileIds,
    };
    void sender.send(input, finishSending);
  }

  function sendGuestNote(password: string | null) {
    if (guest.sending || !ready || chosen) return;
    const input = {
      sign: draft.sign,
      draftId: draft.draftId,
      body: draft.body,
      photos: draft.photos,
      photoFileIds: draft.photoFileIds,
    };
    void guest.send(input, password, finishSending);
  }

  return { confirmSend, sendLetter, sendGuestNote };
}
