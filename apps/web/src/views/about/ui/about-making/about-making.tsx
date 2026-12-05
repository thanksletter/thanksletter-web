import styles from '../about-page.module.scss';
import { AboutText } from '../about-section/about-text';

export function AboutMaking() {
  return (
    <header className={styles.aboutPart} id="about-making">
      <h2 className={styles.aboutPartTitle}>5. 어떻게 변화해 왔나요?</h2>
      <AboutText>
        기획부터 화면 하나하나까지, 만드는 동안 여러 차례 방향을 수정했어요. 기획, 화면, 세부
        사항으로 나누어 정리했어요.
      </AboutText>
    </header>
  );
}
