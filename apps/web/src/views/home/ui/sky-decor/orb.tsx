import { classNames as cx } from '@thanksletter/utils';

import styles from '../home-page.module.scss';

export type OrbSide = 'left' | 'right';

const sideClass: Record<OrbSide, string | undefined> = {
  left: styles.orbLeft,
  right: styles.orbRight,
};

type OrbProps = {
  side: OrbSide;
};

export function Orb({ side }: OrbProps) {
  return <span className={cx(styles.orb, sideClass[side])} aria-hidden="true" />;
}
