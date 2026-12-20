import { useState } from 'react';

import type { NoteDraft } from '@/entities/letter';
import { useSaveDraft } from '@/features/save-draft';

import { readInitialState } from './initial-state';
import type { Recipient } from './types';
import { useComposerBack } from './use-composer-back';
import { useComposerParts } from './use-composer-parts';
import { useComposerSend } from './use-composer-send';
import { useComposerSteps } from './use-composer-steps';

export function useComposer(serverDraft?: NoteDraft | null) {
  const [init] = useState(() => readInitialState(serverDraft));
  const { userName } = init;
  const steps = useComposerSteps(init);
  const { step, setStep, preview, enterRecipient, openPreview, closePreview } = steps;
  const [chosen, setChosen] = useState<Recipient | null>(init.chosen);
  const [pickedInRecipientStep, setPickedInRecipientStep] = useState(false);
  const [body, setBody] = useState(init.body);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const { picker, photos, sign, sender, guest, draft, changed, localDraft } = useComposerParts(
    init,
    chosen,
    body,
  );
  const draftSaver = useSaveDraft();

  const ready = body.trim() !== '' && !photos.busy;

  const { confirmSend, sendLetter, sendGuestNote } = useComposerSend({
    ready,
    draft,
    chosen,
    localDraft,
    sender,
    guest,
    setStep,
  });

  function goRecipient() {
    sign.apply();
    enterRecipient();
  }

  function finish() {
    sign.apply();
    if (chosen) confirmSend();
  }

  function chooseFriend(contact: Recipient) {
    setChosen(contact);
    setPickedInRecipientStep(true);
    picker.setQuery('');
    confirmSend();
  }

  function chooseLink() {
    setChosen(null);
    guest.openPassword();
  }

  const { changeRecipient, goBack, leavePage } = useComposerBack({
    steps,
    localDraft,
    sender,
    changed,
    pickedInRecipientStep,
    clearPickedRecipient: () => {
      setChosen(null);
      setPickedInRecipientStep(false);
    },
    openLeave: () => setLeaveOpen(true),
  });

  const closeLeave = () => {
    if (draftSaver.saving) return;
    draftSaver.resetError();
    setLeaveOpen(false);
  };

  const saveAndLeave = async () => {
    sign.apply();
    if (await draftSaver.save(draft)) leavePage();
  };

  return {
    userName,
    step,
    preview,
    chosen,
    body,
    ready,
    picker,
    photos,
    sign,
    sender,
    guest,
    leaveOpen,
    leaveSaving: draftSaver.saving,
    leaveError: draftSaver.error,
    closeLeave,
    leavePage,
    saveAndLeave: () => void saveAndLeave(),
    chooseFriend,
    chooseLink,
    changeBody: setBody,
    finish,
    goRecipient,
    sendLetter,
    sendGuestNote,
    changeRecipient,
    openPreview,
    closePreview,
    goBack,
  };
}

export type Composer = ReturnType<typeof useComposer>;
