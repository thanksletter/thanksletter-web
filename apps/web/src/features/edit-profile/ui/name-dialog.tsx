import { EditFieldDialog } from './edit-field-dialog';

type NameDialogProps = {
  open: boolean;
  initial: string;
  onSave: (value: string) => Promise<boolean>;
  onClose: () => void;
};

export function NameDialog({ open, initial, onSave, onClose }: NameDialogProps) {
  return (
    <EditFieldDialog
      name="name"
      open={open}
      title="이름 수정하기"
      body="편지와 롤링 페이퍼에 이 이름으로 보여요."
      label="이름"
      initial={initial}
      field={{ maxLength: 10, autoComplete: 'nickname' }}
      canSave={(value) => value.trim() !== ''}
      onSave={onSave}
      onClose={onClose}
    />
  );
}
