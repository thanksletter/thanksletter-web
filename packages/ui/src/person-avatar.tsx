import { classNames } from '@thanksletter/utils';

import { AvatarPhoto } from './avatar-photo';
import styles from './ui.module.scss';

type PersonAvatarProps = {
  name: string;
  tone: number;
  photo?: string | null;
  small?: boolean;
  className?: string;
};

export function PersonAvatar({ name, tone, photo, small, className }: PersonAvatarProps) {
  return (
    <span className={classNames(styles.avatar, small && styles.small, className)} data-tone={tone}>
      {name.slice(0, 1)}
      <AvatarPhoto url={photo} />
    </span>
  );
}
