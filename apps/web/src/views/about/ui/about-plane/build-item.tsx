import type { Build } from '../../model/builds';
import styles from '../about-page.module.scss';

type BuildItemProps = {
  build: Build;
};

export function BuildItem({ build }: BuildItemProps) {
  return (
    <li>
      <span className={styles.aboutBuildArt}>
        <img
          className={build.icon ? styles.aboutBuildIcon : styles.aboutBuildImg}
          src={build.src}
          alt=""
          width={build.width}
          height={build.height}
        />
      </span>
      <p className={styles.aboutBuildLabel}>{build.label}</p>
    </li>
  );
}
