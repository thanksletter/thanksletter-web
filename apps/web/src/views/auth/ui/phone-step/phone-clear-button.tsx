import { ClearIcon } from '@thanksletter/ui';

import styles from '../auth.module.scss';

type PhoneClearButtonProps = { hidden: boolean; onClear: () => void };

export function PhoneClearButton({ hidden, onClear }: PhoneClearButtonProps) {
  return (
    <button
      className={styles.authClear}
      type="button"
      aria-label="번호 지우기"
      hidden={hidden}
      onClick={onClear}
    >
      <ClearIcon className={styles.icon} />
    </button>
  );
}
