import { Button, Dock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import styles from './id-sheet.module.scss';

type IdResultDialogProps = { open: boolean; result: [string, string]; onClose: () => void };

export function IdResultDialog({ open, result, onClose }: IdResultDialogProps) {
  return (
    <Layer
      open={open}
      onClose={onClose}
      aria-labelledby="friend-id-title"
      aria-describedby="friend-id-body"
    >
      <Sheet center className={styles.sheet}>
        <h2 className={ui.sheetTitle} id="friend-id-title">
          {result[0]}
        </h2>
        <p className={ui.sheetBody} id="friend-id-body">
          {result[1]}
        </p>
        <Dock>
          <Button variant="primary" block onClick={onClose}>
            확인
          </Button>
        </Dock>
      </Sheet>
    </Layer>
  );
}
