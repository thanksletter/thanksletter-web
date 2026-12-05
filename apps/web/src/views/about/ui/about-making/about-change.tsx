import { changes } from '../../model/changes';
import styles from '../about-page.module.scss';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { ChangeCard } from './change-card';

export function AboutChange() {
  return (
    <AboutSection id="about-change" title="5-2. 화면" sub>
      <AboutText>처음 모습이 그대로 남은 화면은 거의 없어요. 그중 몇 가지를 소개할게요.</AboutText>
      <ul className={styles.aboutChanges}>
        {changes.map((change) => (
          <ChangeCard key={change.title} change={change} />
        ))}
      </ul>
    </AboutSection>
  );
}
