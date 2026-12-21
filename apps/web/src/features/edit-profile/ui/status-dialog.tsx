import { EditFieldDialog } from './edit-field-dialog';

type StatusDialogProps = {
  open: boolean;
  initial: string;
  onSave: (value: string) => Promise<boolean>;
  onClose: () => void;
};

export function StatusDialog({ open, initial, onSave, onClose }: StatusDialogProps) {
  return (
    <EditFieldDialog
      name="status"
      open={open}
      title="상태 메시지"
      body="친구 목록과 프로필에 보여요."
      label="상태 메시지"
      initial={initial}
      field={{ maxLength: 30, autoComplete: 'off', placeholder: '예: 요즘 감사한 일이 많아요' }}
      canSave={() => true}
      onSave={onSave}
      onClose={onClose}
    />
  );
}
