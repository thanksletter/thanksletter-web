import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent, useRef } from 'react';

import { discardDraft } from '@/features/save-draft';
import type { LetterSender } from '@/features/send-letter';
import { routes } from '@/shared/config/routes';

import { cameFromSite, currentLayer, type Layer } from './history-layer';
import type { Recipient } from './types';
import type { Autosave } from './use-autosave';
import type { ComposerSteps } from './use-composer-steps';
import type { RecipientPicker } from './use-recipient-picker';

type BackDeps = {
  steps: ComposerSteps;
  chosen: Recipient | null;
  picker: RecipientPicker;
  autosave: Autosave;
  sender: LetterSender;
  openLeave: () => void;
};

export function useComposerBack(deps: BackDeps) {
  const { steps, chosen, picker, autosave, sender, openLeave } = deps;
  const { step, setStep, preview, setPreview, bodyBaseRef, closePreview } = steps;
  const router = useRouter();
  const openPicker = useRef(false);

  function changeRecipient() {
    sender.setConfirmOpen(false);
    if (currentLayer() === 'body') {
      openPicker.current = true;
      history.back();
      return;
    }
    setStep('recipient');
    picker.setOpen(true);
  }

  function stepBack() {
    if (preview) setPreview(false);
    else if (step === 'body') setStep('recipient');
    else if (picker.mode === 'direct') picker.setMode('pick');
    else return false;
    return true;
  }

  function leavePage() {
    autosave.cancelSave();
    discardDraft();
    const layer = currentLayer();
    const layers = layer === 'body' ? 1 : layer === 'preview' ? 2 : 0;
    if (history.length > 1 && cameFromSite()) history.go(-(layers + 1));
    else router.replace(routes.home);
  }

  function goBack() {
    if (preview) closePreview();
    else if (step === 'body') openLeave();
    else if (currentLayer()) history.back();
    else if (!stepBack()) leavePage();
  }

  function restoreLayer(layer: Layer | undefined) {
    if (layer === 'preview') {
      if (step !== 'body') setStep('body');
      setPreview(true);
    } else if (layer === 'body') {
      setPreview(false);
      if (step !== 'body' && chosen) setStep('body');
    } else if (layer === 'direct') {
      setStep('recipient');
      picker.setMode('direct');
    } else {
      setPreview(false);
      if (step === 'body' && !bodyBaseRef.current) setStep('recipient');
      if (picker.mode === 'direct') picker.setMode('pick');
    }
  }

  const onPopState = useEffectEvent(() => {
    autosave.flushSave();
    restoreLayer(currentLayer());
    if (openPicker.current) {
      openPicker.current = false;
      picker.setOpen(true);
    }
  });

  useEffect(() => {
    const listener = () => onPopState();
    window.addEventListener('popstate', listener);
    return () => window.removeEventListener('popstate', listener);
  }, []);

  return { changeRecipient, goBack };
}
