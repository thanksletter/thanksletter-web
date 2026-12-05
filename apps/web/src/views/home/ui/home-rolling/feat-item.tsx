import type { Feat } from '../../model/feats';
import styles from '../home-page.module.scss';
import { CheckIcon } from '../icons/check-icon';
import { Lines } from '../lines';

type FeatItemProps = {
  feat: Feat;
};

export function FeatItem({ feat }: FeatItemProps) {
  return (
    <li className={styles.feat}>
      <CheckIcon />
      <h3 className={styles.featTitle}>{feat.title}</h3>
      <p className={styles.featBody}>
        <Lines lines={feat.body} />
      </p>
    </li>
  );
}
