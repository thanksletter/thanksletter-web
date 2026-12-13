import { CheckIcon } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type PaperSwitchItemProps = { name: string; current: boolean; onPick: (current: boolean) => void };

export function PaperSwitchItem({ name, current, onPick }: PaperSwitchItemProps) {
  return (
    <button
      className={styles.paperSwitchItem}
      type="button"
      role="menuitemradio"
      aria-checked={current}
      onClick={() => onPick(current)}
    >
      <span>{name}</span>
      <CheckIcon className={styles.paperSwitchCheck} />
    </button>
  );
}
