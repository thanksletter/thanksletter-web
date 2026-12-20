import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

import { clearDraft } from '@/entities/letter';
import type { LetterSender } from '@/features/send-letter';
import { routes } from '@/shared/config/routes';

import { currentLayer, type Layer } from './history-layer';
import type { ComposerSteps } from './use-composer-steps';
import type { LocalDraft } from './use-local-draft';

type BackDeps = {
  steps: ComposerSteps;
  localDraft: LocalDraft;
  sender: LetterSender;
  changed: boolean;
  pickedInRecipientStep: boolean;
  clearPickedRecipient: () => void;
  openLeave: () => void;
};

export function useComposerBack(deps: BackDeps) {
  const {
    steps,
    localDraft,
    sender,
    changed,
    pickedInRecipientStep,
    clearPickedRecipient,
    openLeave,
  } = deps;
  const { step, setStep, preview, setPreview, enterRecipient, closePreview } = steps;
  const router = useRouter();

  function changeRecipient() {
    sender.setConfirmOpen(false);
    if (step === 'body') enterRecipient();
  }

  function leavePage() {
    localDraft.stop();
    clearDraft();
    router.replace(routes.home);
  }

  function goBack() {
    if (preview) closePreview();
    else if (step === 'recipient') history.back();
    else if (step === 'body' && changed) openLeave();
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
      }
      setStep('body');
    }
  }

  const onPopState = useEffectEvent(() => {
    restoreLayer(currentLayer());
  });

  useEffect(() => {
    const listener = () => onPopState();
    window.addEventListener('popstate', listener);
    return () => window.removeEventListener('popstate', listener);
  }, []);

  return { changeRecipient, goBack, leavePage };
}
