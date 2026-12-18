import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type InviteSentDialogProps = {
  name: string | null;
  onCancelInvite: () => void;
  onClose: () => void;
};

export function InviteSentDialog({ name, onCancelInvite, onClose }: InviteSentDialogProps) {
  return (
    <Layer
      open={name !== null}
      onClose={onClose}
      data-name="invite-sent"
      aria-labelledby="invite-sent-title"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="invite-sent-title">
          {`${name ?? ''} 님에게 초대를 보냈어요`}
        </h2>
        <p className={ui.sheetBody}>상대방이 초대를 수락하면 롤링 페이퍼에 함께 참여해요.</p>
        <ConfirmDock
          cancelLabel="초대 취소"
          confirmLabel="확인"
          onCancel={onCancelInvite}
          onConfirm={onClose}
        />
      </Sheet>
    </Layer>
  );
}
