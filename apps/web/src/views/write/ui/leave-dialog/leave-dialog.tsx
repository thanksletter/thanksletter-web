'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useEffect, useRef } from 'react';

import { useComposerContext } from '../../model/composer-context';
import { WRITE_TEXT } from '../../model/write-text';

export function LeaveDialog() {
  const { leaveOpen, leaveSaving, leaveError, closeLeave, leavePage, saveAndLeave } =
    useComposerContext();
  const saveRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (leaveOpen) saveRef.current?.focus();
  }, [leaveOpen]);

  return (
    <Layer
      open={leaveOpen}
      onClose={closeLeave}
      onCancel={(event) => {
        if (leaveSaving) event.preventDefault();
      }}
      aria-labelledby="leave-title"
      aria-describedby="leave-body"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="leave-title">
          {WRITE_TEXT.leaveTitle}
        </h2>
        <p className={ui.sheetBody} id="leave-body">
          {WRITE_TEXT.leaveBody}
        </p>
        {leaveError && (
          <p className={ui.fieldError} role="alert">
            {leaveError}
          </p>
        )}
        <ConfirmDock
          cancelLabel={WRITE_TEXT.leaveDiscard}
          confirmLabel={WRITE_TEXT.leaveSave}
          confirmRef={saveRef}
          disabled={leaveSaving}
          cancelDisabled={leaveSaving}
          onCancel={leavePage}
          onConfirm={saveAndLeave}
        />
      </Sheet>
    </Layer>
  );
}
