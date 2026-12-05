import type { TimelineEntry } from '../../model/timeline';
import styles from '../about-page.module.scss';
import { AboutShots } from '../about-shots/about-shots';

type TimelineItemProps = {
  entry: TimelineEntry;
};

export function TimelineItem({ entry }: TimelineItemProps) {
  return (
    <li className={styles.aboutTimelineItem}>
      <p className={styles.aboutTimelineTitle}>{entry.title}</p>
      <p className={styles.aboutTimelineText}>{entry.text}</p>
      <AboutShots shots={entry.shots} pair={entry.pair} />
    </li>
  );
}
