import { useState } from 'react';

import type { Draft } from '@/entities/letter';
import { discardDraft } from '@/features/save-draft';

import { currentLayer } from './history-layer';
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
  const { step, setStep, preview, enterBody, openPreview, closePreview } = steps;
  const [chosen, setChosen] = useState<Recipient | null>(init.chosen);
  const [body, setBody] = useState(init.body);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const { picker, photos, sign, sender, guest, draft, autosave } = useComposerParts(
    init,
    chosen,
    body,
  );

  useHandoffCleanup();

  const ready = body.trim() !== '' && !photos.busy;

  function choose(contact: Recipient, save = true) {
    setChosen(contact);
    if (save) autosave.markSaving();
    picker.setQuery('');
    picker.setOpen(false);
  }

  const { finish, sendLetter, sendGuestNote } = useComposerSend({
    ready,
    draft,
    chosen,
    autosave,
    sender,
    guest,
    setStep,
  });

  function next() {
    if (step === 'body') finish();
    else if (chosen) enterBody();
  }

  const { changeRecipient, goBack } = useComposerBack({
    steps,
    picker,
    autosave,
    sender,
    draftId: init.draftId,
    openLeave: () => setLeaveOpen(true),
  });

  function chooseFriendForNote() {
    guest.closeChoice();
    changeRecipient();
  }

  function resetComposer() {
    setLeaveOpen(false);
    autosave.cancelSave();
    discardDraft(init.draftId);
    setChosen(null);
    setBody('');
    photos.restore([]);
    sign.setSign(userName);
    autosave.resetSave();
    setStep('recipient');
    if (currentLayer()) history.back();
  }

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
    sender,
    guest,
    save: autosave.save,
    flushSave: autosave.flushSave,
    leaveOpen,
    closeLeave: () => setLeaveOpen(false),
    resetComposer,
    choose,
    changeBody,
    next,
    finish,
    sendLetter,
    sendGuestNote,
    startWithoutRecipient: enterBody,
    chooseFriendForNote,
    changeRecipient,
    openPreview,
    closePreview,
    goBack,
  };
}

export type Composer = ReturnType<typeof useComposer>;
