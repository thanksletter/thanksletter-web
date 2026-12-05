import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import styles from './id-sheet.module.scss';

type IdConfirmDialogProps = {
  open: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function IdConfirmDialog({ open, name, onClose, onConfirm }: IdConfirmDialogProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="friend-id-confirm-title">
      <Sheet className={styles.sheet}>
        <h2 className={ui.sheetTitle} id="friend-id-confirm-title">
          <span>{name}</span> 님에게 친구 요청을 보낼까요?
        </h2>
        <p className={ui.sheetBody}>상대가 수락하면 친구가 돼요.</p>
        <ConfirmDock confirmLabel="요청" onCancel={onClose} onConfirm={onConfirm} />
      </Sheet>
    </Layer>
  );
}
