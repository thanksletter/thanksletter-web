'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useEffect, useRef } from 'react';

import { DRAFT_CHOICE_TEXT } from '../model/draft-choice-text';
import type { DraftChoice } from '../model/use-draft-choice';

type DraftChoiceDialogProps = { choice: DraftChoice; onClose: () => void };

export function DraftChoiceDialog({ choice, onClose }: DraftChoiceDialogProps) {
  const resumeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => resumeRef.current?.focus(), []);

  return (
    <Layer
      open
      onClose={onClose}
      aria-labelledby="draft-choice-title"
      aria-describedby="draft-choice-body"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="draft-choice-title">
          {DRAFT_CHOICE_TEXT.title}
        </h2>
        <p className={ui.sheetBody} id="draft-choice-body">
          {DRAFT_CHOICE_TEXT.body(choice.recipientName)}
        </p>
        <ConfirmDock
          cancelLabel={DRAFT_CHOICE_TEXT.startNew}
          confirmLabel={DRAFT_CHOICE_TEXT.resume}
          confirmRef={resumeRef}
          onCancel={choice.startNew}
          onConfirm={choice.resume}
        />
      </Sheet>
    </Layer>
  );
}
