import { discardDraft, finishDraft } from '@/features/save-draft';
import type { GuestNoteSender, LetterSender } from '@/features/send-letter';

import type { Recipient, Step } from './types';
import type { Autosave } from './use-autosave';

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
  autosave: Autosave;
  sender: LetterSender;
  guest: GuestNoteSender;
  setStep: (next: Step) => void;
};

export function useComposerSend(deps: SendDeps) {
  const { ready, draft, chosen, autosave, sender, guest, setStep } = deps;

  function finish() {
    if (!ready) return;
    autosave.cancelSave();
    finishDraft(draft);
    if (chosen) sender.openConfirm();
    else guest.openChoice();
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
    void sender.send(input, () => {
      autosave.cancelSave();
      discardDraft();
      setStep('sent');
    });
  }

  function sendGuestNote(password: string) {
    if (guest.sending || !ready || chosen) return;
    const input = {
      sign: draft.sign,
      draftId: draft.draftId,
      body: draft.body,
      photos: draft.photos,
      photoFileIds: draft.photoFileIds,
    };
    void guest.send(input, password, () => {
      autosave.cancelSave();
      discardDraft();
      setStep('sent');
    });
  }

  return { finish, sendLetter, sendGuestNote };
}
