'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { DELETE_DRAFT_TEXT } from '../model/delete-draft-text';

type DeleteDraftDialogProps = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteDraftDialog({ open, busy, onClose, onConfirm }: DeleteDraftDialogProps) {
  return (
    <Layer
      open={open}
      onClose={onClose}
      data-name="delete-draft"
      aria-labelledby="delete-draft-title"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="delete-draft-title">
          {DELETE_DRAFT_TEXT.title}
        </h2>
        <p className={ui.sheetBody}>{DELETE_DRAFT_TEXT.body}</p>
        <ConfirmDock
          confirmLabel={DELETE_DRAFT_TEXT.action}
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
