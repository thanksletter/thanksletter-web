import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useState } from 'react';

import { AgreeCheck } from './agree-check';
import styles from './leave-dialog.module.scss';

type LeaveDialogProps = { name: string; open: boolean; onConfirm: () => void; onClose: () => void };

export function LeaveDialog({ name, open, onConfirm, onClose }: LeaveDialogProps) {
  const [agreed, setAgreed] = useState(false);
  return (
    <Layer open={open} onClose={onClose} data-name="leave" aria-labelledby="leave-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="leave-title">
          <span>{name}</span>님, 잠깐만요!
        </h2>
        <p className={ui.sheetBody}>
          탈퇴하면 계정을 <b className={styles.strong}>되돌릴 수 없어요.</b> 보낸 편지와 롤링
          페이퍼는 남아 있어요.
        </p>
        <AgreeCheck checked={agreed} onChange={setAgreed} />
        <ConfirmDock
          confirmLabel="탈퇴하기"
          variant="danger"
          disabled={!agreed}
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
