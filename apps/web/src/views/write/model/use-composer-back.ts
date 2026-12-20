import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

import { noteKeys } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';
import { discardDraft } from '@/features/save-draft';
import type { LetterSender } from '@/features/send-letter';
import { routes } from '@/shared/config/routes';

import { currentLayer, type Layer } from './history-layer';
import type { Autosave } from './use-autosave';
import type { ComposerSteps } from './use-composer-steps';

type BackDeps = {
  steps: ComposerSteps;
  autosave: Autosave;
  sender: LetterSender;
  draftId: string;
  pickedInRecipientStep: boolean;
  clearPickedRecipient: () => void;
  openLeave: () => void;
};

export function useComposerBack(deps: BackDeps) {
  const {
    steps,
    autosave,
    sender,
    draftId,
    pickedInRecipientStep,
    clearPickedRecipient,
    openLeave,
  } = deps;
  const { step, setStep, preview, setPreview, enterRecipient, closePreview } = steps;
  const router = useRouter();
  const client = useQueryClient();

  function changeRecipient() {
    sender.setConfirmOpen(false);
    if (step === 'body') enterRecipient();
  }

  function leavePage() {
    autosave.cancelSave();
    discardDraft(draftId);
    void client.invalidateQueries({ queryKey: noteKeys.drafts(String(readUserSeq())) });
    router.replace(routes.home);
  }

  function goBack() {
    if (preview) closePreview();
    else if (step === 'recipient') history.back();
    else if (step === 'body') openLeave();
    else leavePage();
  }

  function restoreLayer(layer: Layer | undefined) {
    if (step === 'sent') return;
    if (layer === 'preview') {
      if (step !== 'body') setStep('body');
      setPreview(true);
    } else if (layer === 'recipient') {
      setStep('recipient');
    } else {
      if (step === 'recipient' && pickedInRecipientStep) {
        clearPickedRecipient();
        autosave.markSaving();
      }
      setStep('body');
    }
  }

  const onPopState = useEffectEvent(() => {
    autosave.flushSave();
    restoreLayer(currentLayer());
  });

  useEffect(() => {
    const listener = () => onPopState();
    window.addEventListener('popstate', listener);
    return () => window.removeEventListener('popstate', listener);
  }, []);

  return { changeRecipient, goBack, leavePage };
}
