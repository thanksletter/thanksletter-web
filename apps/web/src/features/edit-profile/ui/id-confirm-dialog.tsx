import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type IdConfirmDialogProps = { open: boolean; onConfirm: () => void; onClose: () => void };

export function IdConfirmDialog({ open, onConfirm, onClose }: IdConfirmDialogProps) {
  return (
    <Layer open={open} onClose={onClose} data-name="id-confirm" aria-labelledby="id-confirm-title">
      <Sheet center>
        <h2 className={ui.sheetTitle} id="id-confirm-title">
          ID를 변경하시겠습니까?
        </h2>
        <ConfirmDock confirmLabel="확인" onCancel={onClose} onConfirm={onConfirm} />
      </Sheet>
    </Layer>
  );
}
