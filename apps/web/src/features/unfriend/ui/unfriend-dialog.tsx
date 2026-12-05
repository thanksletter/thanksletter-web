import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type UnfriendDialogProps = {
  open: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function UnfriendDialog({ open, name, onClose, onConfirm }: UnfriendDialogProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="unfriend-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="unfriend-title">
          <span>{name}</span> 님과 친구를 해제할까요?
        </h2>
        <p className={ui.sheetBody}>주고받은 편지는 그대로 남아요. 상대에게는 알리지 않아요.</p>
        <ConfirmDock
          confirmLabel="해제"
          variant="danger"
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
