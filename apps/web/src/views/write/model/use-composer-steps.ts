import { useRef, useState } from 'react';

import { currentLayer, pushLayer } from './history-layer';
import type { InitialState } from './initial-state';
import type { Step } from './types';

export function useComposerSteps(init: InitialState) {
  const [step, setStepState] = useState<Step>(init.step);
  const [preview, setPreview] = useState(false);
  const bodyBaseRef = useRef(init.bodyBase);

  function setStep(next: Step) {
    setStepState(next);
    if (next === 'recipient') bodyBaseRef.current = false;
    setPreview(false);
  }

  function enterBody() {
    setStep('body');
    pushLayer('body');
  }

  const openPreview = () => {
    setPreview(true);
    pushLayer('preview');
  };

  const closePreview = () => {
    if (currentLayer() === 'preview') history.back();
    else setPreview(false);
  };

  return {
    step,
    setStep,
    preview,
    setPreview,
    bodyBaseRef,
    enterBody,
    openPreview,
    closePreview,
  };
}

export type ComposerSteps = ReturnType<typeof useComposerSteps>;
