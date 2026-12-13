import { classNames as cx } from '@thanksletter/utils';

import type { Shot } from '../../model/shots';
import styles from '../about-page.module.scss';
import { ShotFigure } from './shot-figure';

type AboutShotsProps = {
  shots: Shot[];
  pair?: boolean;
};

export function AboutShots({ shots, pair }: AboutShotsProps) {
  return (
    <div className={cx(styles.aboutShots, pair && styles.aboutShotsPair)}>
      {shots.map((shot) => (
        <ShotFigure key={shot.src} shot={shot} />
      ))}
    </div>
  );
}
