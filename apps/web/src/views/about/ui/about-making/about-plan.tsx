import { timeline } from '../../model/timeline';
import styles from '../about-page.module.scss';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { TimelineItem } from './timeline-item';

export function AboutPlan() {
  return (
    <AboutSection id="about-plan" title="5-1. 기획" sub>
      <AboutText>처음부터 지금까지, 아이디어의 흐름을 순서대로 정리했어요.</AboutText>
      <ol className={styles.aboutTimeline}>
        {timeline.map((entry) => (
          <TimelineItem key={entry.title} entry={entry} />
        ))}
      </ol>
    </AboutSection>
  );
}
