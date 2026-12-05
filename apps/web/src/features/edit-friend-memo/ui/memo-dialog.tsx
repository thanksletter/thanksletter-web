import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import type { MemoEditor } from '../model/use-memo-editor';
import styles from './memo-dialog.module.scss';
import { MemoField } from './memo-field';

type MemoDialogProps = { memo: MemoEditor };

export function MemoDialog({ memo }: MemoDialogProps) {
  return (
    <Layer open={memo.open} onClose={memo.close} aria-labelledby="memo-title">
      <Sheet className={styles.sheet}>
        <h2 className={ui.sheetTitle} id="memo-title">
          설명 수정
        </h2>
        <p className={ui.sheetBody}>나만 확인할 수 있고, 친구 목록에서 이름 아래에 보여요.</p>
        <MemoField memo={memo} />
        <ConfirmDock confirmLabel="저장" onCancel={memo.close} onConfirm={memo.save} />
      </Sheet>
    </Layer>
  );
}
