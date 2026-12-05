import { HeartIcon } from '@thanksletter/ui';

import styles from '../auth.module.scss';

type LetterChipProps = { text: string };

export function LetterChip({ text }: LetterChipProps) {
  return (
    <span className={styles.authChip}>
      <HeartIcon className={styles.icon} />
      <span>{text}</span>
    </span>
  );
}
