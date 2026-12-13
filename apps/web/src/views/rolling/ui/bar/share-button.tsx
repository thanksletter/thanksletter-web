import { LinkIcon, ui } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type ShareButtonProps = { hidden: boolean; label: string; onClick: () => void };

export function ShareButton({ hidden, label, onClick }: ShareButtonProps) {
  return (
    <button className={styles.paperIconBtn} type="button" hidden={hidden} onClick={onClick}>
      <LinkIcon className={styles.paperIcon} />
      <span className={ui.visuallyHidden}>{label}</span>
    </button>
  );
}
