import type { Shot } from '../../model/shots';
import styles from '../about-page.module.scss';

type ShotFigureProps = {
  shot: Shot;
};

export function ShotFigure({ shot }: ShotFigureProps) {
  return (
    <figure>
      <img className={styles.aboutShotImg} src={shot.src} alt={shot.alt} loading="lazy" />
      <figcaption className={styles.aboutShotCap}>{shot.caption}</figcaption>
    </figure>
  );
}
