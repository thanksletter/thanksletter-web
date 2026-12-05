import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type LogoutDialogProps = { open: boolean; onConfirm: () => void; onClose: () => void };

export function LogoutDialog({ open, onConfirm, onClose }: LogoutDialogProps) {
  return (
    <Layer open={open} onClose={onClose} data-name="logout" aria-labelledby="logout-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="logout-title">
          로그아웃할까요?
        </h2>
        <ConfirmDock confirmLabel="로그아웃" onCancel={onClose} onConfirm={onConfirm} />
      </Sheet>
    </Layer>
  );
}
