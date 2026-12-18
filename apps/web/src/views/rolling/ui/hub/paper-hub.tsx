import styles from '../rolling.module.scss';
import { HubCardGrid } from './hub-card-grid';
import { HubMore } from './hub-more';

export function PaperHub() {
  return (
    <section className={styles.paperHub} aria-labelledby="hub-title">
      <div className={styles.paperHubInner}>
        <h1 className={styles.paperHubTitle} id="hub-title">
          롤링 페이퍼
        </h1>
        <div className={styles.paperHubHead}>
          <p className={styles.paperHubSub}>롤링 페이퍼를 선택하거나 새로 만들어 주세요.</p>
          <HubMore />
        </div>
        <HubCardGrid />
      </div>
    </section>
  );
}
