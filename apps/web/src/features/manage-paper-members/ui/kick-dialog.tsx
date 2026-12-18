import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type KickDialogProps = { name: string | null; onConfirm: () => void; onClose: () => void };

export function KickDialog({ name, onConfirm, onClose }: KickDialogProps) {
  return (
    <Layer open={name !== null} onClose={onClose} data-name="kick" aria-labelledby="kick-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="kick-title">
          {`${name ?? ''} 님을 내보낼까요?`}
        </h2>
        <p className={ui.sheetBody}>내보내도 다시 초대해서 수락하면 함께할 수 있어요.</p>
        <ConfirmDock
          confirmLabel="내보내기"
          variant="danger"
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
