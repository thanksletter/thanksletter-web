import { classNames } from '@thanksletter/utils';

import styles from './ui.module.scss';

type PersonAvatarProps = { name: string; tone: number; small?: boolean; className?: string };

export function PersonAvatar({ name, tone, small, className }: PersonAvatarProps) {
  return (
    <span className={classNames(styles.avatar, small && styles.small, className)} data-tone={tone}>
      {name.slice(0, 1)}
    </span>
  );
}
