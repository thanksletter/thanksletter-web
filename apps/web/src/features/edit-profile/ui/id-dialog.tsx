import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import { useState } from 'react';

import { idNotice } from '../model/use-user-id';
import { EditFieldDialog } from './edit-field-dialog';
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

export function IdDialog({ readLock, ...props }: IdDialogProps) {
  const [lock] = useState(readLock);
  return (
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
    />
  );
}
