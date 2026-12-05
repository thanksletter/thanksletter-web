'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type StopDialogProps = { open: boolean; name: string; onClose: () => void; onConfirm: () => void };

export function StopDialog({ open, name, onClose, onConfirm }: StopDialogProps) {
  return (
    <Layer open={open} onClose={onClose} data-name="stop" aria-labelledby="stop-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="stop-title">
          링크 공개를 중지할까요?
        </h2>
        <p className={ui.sheetBody}>
          <span>{name}</span> 님이 링크로 편지를 열 수 없게 돼요. 언제든 다시 공개할 수 있어요.
        </p>
        <ConfirmDock
          confirmLabel="공개 중지"
          variant="danger"
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
