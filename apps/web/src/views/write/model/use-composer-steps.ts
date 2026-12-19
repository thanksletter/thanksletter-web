import { useState } from 'react';

import { currentLayer, pushLayer } from './history-layer';
import type { InitialState } from './initial-state';
import type { Step } from './types';

export function useComposerSteps(init: InitialState) {
  const [step, setStepState] = useState<Step>(init.step);
  const [preview, setPreview] = useState(false);

  function setStep(next: Step) {
    setStepState(next);
    setPreview(false);
  }

  function enterRecipient() {
    setStep('recipient');
    pushLayer('recipient');
  }

  const openPreview = () => {
    setPreview(true);
    pushLayer('preview');
  };

  const closePreview = () => {
    if (currentLayer() === 'preview') history.back();
    else setPreview(false);
  };

  return { step, setStep, preview, setPreview, enterRecipient, openPreview, closePreview };
}

export type ComposerSteps = ReturnType<typeof useComposerSteps>;
