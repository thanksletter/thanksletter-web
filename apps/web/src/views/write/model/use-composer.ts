import { useState } from 'react';

import type { Draft } from '@/entities/letter';
import { reopenDraft } from '@/features/save-draft';

import { readInitialState } from './initial-state';
import type { Recipient } from './types';
import { useComposerBack } from './use-composer-back';
import { useComposerParts } from './use-composer-parts';
import { useComposerSend } from './use-composer-send';
import { useComposerSteps } from './use-composer-steps';
import { useHandoffCleanup } from './use-handoff-cleanup';

export function useComposer(serverDraft?: Draft | null) {
  const [init] = useState(() => readInitialState(serverDraft));
  const { userName } = init;
  const steps = useComposerSteps(init);
  const { step, setStep, preview, enterRecipient, openPreview, closePreview } = steps;
  const [chosen, setChosen] = useState<Recipient | null>(init.chosen);
  const [pickedInRecipientStep, setPickedInRecipientStep] = useState(false);
  const [body, setBody] = useState(init.body);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const { picker, photos, sign, sender, guest, draft, autosave } = useComposerParts(
    init,
    chosen,
    body,
  );

  useHandoffCleanup();

  const ready = body.trim() !== '' && !photos.busy;

  const { confirmSend, sendLetter, sendGuestNote } = useComposerSend({
    ready,
    draft,
    chosen,
    autosave,
    sender,
    guest,
    setStep,
  });

  function closeConfirm() {
    if (sender.sending) return;
    sender.closeConfirm();
    reopenDraft();
  }

  function finish() {
    if (chosen) confirmSend(chosen);
  }

  function chooseFriend(contact: Recipient) {
    setChosen(contact);
    setPickedInRecipientStep(true);
    picker.setQuery('');
    confirmSend(contact);
  }

  function chooseLink() {
    setChosen(null);
    guest.openPassword();
  }

  const { changeRecipient, goBack, leavePage } = useComposerBack({
    steps,
    autosave,
    sender,
    draftId: init.draftId,
    pickedInRecipientStep,
    clearPickedRecipient: () => {
      setChosen(null);
      setPickedInRecipientStep(false);
    },
    openLeave: () => setLeaveOpen(true),
  });

  const changeBody = (value: string) => {
    setBody(value);
    autosave.markSaving();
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
    sender: { ...sender, closeConfirm },
    guest,
    save: autosave.save,
    flushSave: autosave.flushSave,
    leaveOpen,
    closeLeave: () => setLeaveOpen(false),
    leavePage,
    chooseFriend,
    chooseLink,
    changeBody,
    finish,
    goRecipient: enterRecipient,
    sendLetter,
    sendGuestNote,
    changeRecipient,
    openPreview,
    closePreview,
    goBack,
  };
}

export type Composer = ReturnType<typeof useComposer>;
