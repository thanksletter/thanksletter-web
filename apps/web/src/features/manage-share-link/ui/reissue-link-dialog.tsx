import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type ReissueLinkDialogProps = {
  open: boolean;
  group: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function ReissueLinkDialog({ open, group, onConfirm, onClose }: ReissueLinkDialogProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="reissue-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="reissue-title">
          링크를 재발급할까요?
        </h2>
        <p className={ui.sheetBody}>
          지금까지 보낸 링크는 더 이상 열리지 않아요. 새 링크를 다시 보내 주세요.
          {group && ' 이미 참여한 멤버는 그대로 이용할 수 있어요.'}
        </p>
        <ConfirmDock
          confirmLabel="재발급"
          variant="danger"
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
