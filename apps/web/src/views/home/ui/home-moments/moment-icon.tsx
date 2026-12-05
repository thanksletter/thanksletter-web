import type { MomentIconName } from '../../model/moments';
import styles from '../home-page.module.scss';

type MomentIconProps = {
  name: MomentIconName;
};

export function MomentIcon({ name }: MomentIconProps) {
  return (
    <span className={styles.momentIcon}>
      <svg className={styles.momentSvg} width="88" height="88" aria-hidden="true">
        <use href={`/icons/moments.svg#${name}`} />
      </svg>
    </span>
  );
}
