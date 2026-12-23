'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { DELETE_GUEST_NOTE_TEXT } from '../model/delete-guest-note-text';

type DeleteGuestNoteDialogProps = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteGuestNoteDialog({
  open,
  busy,
  onClose,
  onConfirm,
}: DeleteGuestNoteDialogProps) {
  return (
    <Layer
      open={open}
      onClose={onClose}
      onCancel={(event) => {
        if (busy) event.preventDefault();
      }}
      data-name="delete-guest-note"
      aria-labelledby="delete-guest-note-title"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="delete-guest-note-title">
          {DELETE_GUEST_NOTE_TEXT.title}
        </h2>
        <p className={ui.sheetBody}>{DELETE_GUEST_NOTE_TEXT.body}</p>
        <ConfirmDock
          confirmLabel={DELETE_GUEST_NOTE_TEXT.action}
          variant="danger"
          disabled={busy}
          cancelDisabled={busy}
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
