'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type PurgeDialogProps = {
  open: boolean;
  title: string;
  body: string;
  action: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function PurgeDialog({ open, title, body, action, onClose, onConfirm }: PurgeDialogProps) {
  return (
    <Layer open={open} onClose={onClose} data-name="purge" aria-labelledby="purge-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="purge-title">
          {title}
        </h2>
        <p className={ui.sheetBody}>{body}</p>
        <ConfirmDock
          confirmLabel={action}
          variant="danger"
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
