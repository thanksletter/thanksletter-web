import type { TocEntry } from '../../model/toc';
import styles from '../about-page.module.scss';
import { TocLink } from './toc-link';

type TocItemProps = {
  entry: TocEntry;
};

export function TocItem({ entry }: TocItemProps) {
  return (
    <li>
      <TocLink target={entry.target} label={entry.label} />
      {entry.children && (
        <ol className={styles.aboutTocSub}>
          {entry.children.map((child) => (
            <li key={child.target}>
              <TocLink target={child.target} label={child.label} sub />
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
