import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type LetterPerson } from '@/entities/letter';

import { initialOf, toneOf } from '../../model/letterbox';
import styles from '../letterbox.module.scss';

type ItemAvatarProps = { person: LetterPerson };

export function ItemAvatar({ person }: ItemAvatarProps) {
  return (
    <span className={cx(ui.avatar, styles.inboxAvatar)} data-tone={toneOf(person)}>
      {initialOf(person)}
    </span>
  );
}
