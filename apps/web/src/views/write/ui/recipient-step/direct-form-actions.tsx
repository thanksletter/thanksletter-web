import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../write-page.module.scss';

type DirectFormActionsProps = { canApply: boolean; onCancel: () => void; onApply: () => void };

export function DirectFormActions({ canApply, onCancel, onApply }: DirectFormActionsProps) {
  return (
    <div className={styles.recipientFormActions}>
      <button className={cx(ui.btn, ui.medium, ui.ghost)} type="button" onClick={onCancel}>
        취소
      </button>
      <button
        className={cx(ui.btn, ui.medium, ui.primary)}
        type="button"
        disabled={!canApply}
        onClick={onApply}
      >
        선택
      </button>
    </div>
  );
}
