import { DownloadIcon, ui } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type SaveImageButtonProps = { hidden: boolean; disabled: boolean; onClick: () => void };

export function SaveImageButton({ hidden, disabled, onClick }: SaveImageButtonProps) {
  return (
    <button
      className={styles.paperIconBtn}
      type="button"
      hidden={hidden}
      disabled={disabled}
      onClick={onClick}
    >
      <DownloadIcon className={styles.paperIcon} />
      <span className={ui.visuallyHidden}>이미지로 저장</span>
    </button>
  );
}
