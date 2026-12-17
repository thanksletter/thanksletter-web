import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import { useState } from 'react';

import { idNotice } from '../model/use-user-id';
import { EditFieldDialog } from './edit-field-dialog';
import { IdConfirmDialog } from './id-confirm-dialog';
import styles from './id-dialog.module.scss';

type IdDialogProps = {
  open: boolean;
  initial: string;
  readLock: () => Date | null;
  selectSignal: number;
  canSave: (value: string) => boolean;
  onSave: (value: string) => boolean;
  onClose: () => void;
};

export function IdDialog({ readLock, onSave, ...props }: IdDialogProps) {
  const [lock] = useState(readLock);
  const [pending, setPending] = useState<string | null>(null);

  const confirm = () => {
    if (pending === null) return;
    setPending(null);
    if (onSave(pending)) props.onClose();
  };

  return (
    <>
      <EditFieldDialog
        {...props}
        name="id"
        title="ID 변경하기"
        body="한글, 영문, 숫자, 특수문자로 2~20자까지 쓸 수 있어요."
        label="ID"
        notice={
          <p className={cx(ui.alert, ui.info, styles.notice)} role="status">
            {idNotice(lock)}
          </p>
        }
        field={{
          maxLength: 20,
          autoComplete: 'username',
          autoCapitalize: 'none',
          spellCheck: false,
          disabled: Boolean(lock),
        }}
        onSave={(value) => {
          setPending(value);
          return false;
        }}
      />
      <IdConfirmDialog
        open={props.open && pending !== null}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </>
  );
}
