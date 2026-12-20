import { useEffect, useState } from 'react';

import { currentLayer, dropLayer, pushLayer } from './history-layer';
import type { InitialState } from './initial-state';
import type { Step } from './types';

export function useComposerSteps(init: InitialState) {
  const [restored] = useState(() => (init.body.trim() ? currentLayer() : undefined));
  const [step, setStepState] = useState<Step>(restored === 'recipient' ? 'recipient' : init.step);
  const [preview, setPreview] = useState(restored === 'preview');

  useEffect(() => {
    if (!restored && currentLayer()) dropLayer();
  }, [restored]);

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
