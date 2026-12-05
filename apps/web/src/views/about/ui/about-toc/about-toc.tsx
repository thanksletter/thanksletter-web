import { tocEntries } from '../../model/toc';
import styles from '../about-page.module.scss';
import { TocItem } from './toc-item';

export function AboutToc() {
  return (
    <nav className={styles.aboutToc} aria-label="목차">
      <p className={styles.aboutTocTitle}>목차</p>
      <ol className={styles.aboutTocList}>
        {tocEntries.map((entry) => (
          <TocItem key={entry.target} entry={entry} />
        ))}
      </ol>
    </nav>
  );
}
