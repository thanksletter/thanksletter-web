import type { Build } from '../../model/builds';
import styles from '../about-page.module.scss';
import { BuildItem } from './build-item';

type BuildListProps = {
  builds: Build[];
};

export function BuildList({ builds }: BuildListProps) {
  return (
    <ol className={styles.aboutBuild}>
      {builds.map((build) => (
        <BuildItem key={build.label} build={build} />
      ))}
    </ol>
  );
}
