import { CheckIcon, PersonAvatar, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { PersonText } from '@/shared/ui/person-text';

import styles from './create-dialog.module.scss';

type FriendPickProps = {
  name: string;
  tone: number;
  sub: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
  rowClassName: string;
  nameClassName: string;
};

export function FriendPick({
  name,
  tone,
  sub,
  checked,
  onToggle,
  rowClassName,
  nameClassName,
}: FriendPickProps) {
  return (
    <label className={cx(rowClassName, styles.paperPick)}>
      <input
        className={cx(ui.visuallyHidden, styles.paperPickInput)}
        type="checkbox"
        checked={checked}
        onChange={(event) => onToggle(event.target.checked)}
      />
      <PersonAvatar name={name} tone={tone} />
      <PersonText name={name} sub={sub} nameClassName={nameClassName} />
      <span className={styles.paperPickMark} aria-hidden="true">
        <CheckIcon className={styles.paperIcon} />
      </span>
    </label>
  );
}
