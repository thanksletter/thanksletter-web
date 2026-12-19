import { discardDraft, finishDraft } from '@/features/save-draft';
import type { LetterSender } from '@/features/send-letter';
import type { LetterShare } from '@/features/share-letter';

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
  share: LetterShare;
  setStep: (next: Step) => void;
};

export function useComposerSend(deps: SendDeps) {
  const { ready, draft, chosen, autosave, sender, share, setStep } = deps;

  function finish() {
    if (!ready) return;
    autosave.cancelSave();
    finishDraft(draft);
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
    void sender.send(input, () => {
      share.reset();
      autosave.cancelSave();
      discardDraft();
      setStep('sent');
    });
  }

  return { finish, sendLetter };
}
