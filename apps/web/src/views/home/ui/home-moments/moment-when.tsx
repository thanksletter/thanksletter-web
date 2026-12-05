import { Fragment } from 'react';

import styles from '../home-page.module.scss';

type MomentWhenProps = {
  phrases: string[];
};

export function MomentWhen({ phrases }: MomentWhenProps) {
  return (
    <p className={styles.momentWhen}>
      {phrases.map((phrase) => (
        <Fragment key={phrase}>
          <span className={styles.momentPhrase}>{phrase}</span>{' '}
        </Fragment>
      ))}
    </p>
  );
}
