'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

const DEFAULT_BODY =
  '차단하면 이 사람의 편지를 더 받지 않아요. 차단은 내 정보에서 해제할 수 있어요.';

type BlockDialogProps = {
  open: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => void;
  body?: string;
  titleId?: string;
  dataName?: string;
};

export function BlockDialog({
  open,
  name,
  onClose,
  onConfirm,
  body = DEFAULT_BODY,
  titleId = 'block-title',
  dataName,
}: BlockDialogProps) {
  return (
    <Layer open={open} onClose={onClose} data-name={dataName} aria-labelledby={titleId}>
      <Sheet>
        <h2 className={ui.sheetTitle} id={titleId}>
          <span>{name}</span> 님을 차단할까요?
        </h2>
        <p className={ui.sheetBody}>{body}</p>
        <ConfirmDock
          confirmLabel="차단"
          variant="danger"
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
