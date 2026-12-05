import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { HubCardGrid } from './hub-card-grid';
import { HubCreateButton } from './hub-create-button';

export function PaperHub() {
  const { createForm } = useRollingContext();
  return (
    <section className={styles.paperHub} aria-labelledby="hub-title">
      <div className={styles.paperHubInner}>
        <h1 className={styles.paperHubTitle} id="hub-title">
          롤링 페이퍼
        </h1>
        <div className={styles.paperHubHead}>
          <p className={styles.paperHubSub}>롤링 페이퍼를 선택하거나 새로 만들어 주세요.</p>
          <HubCreateButton onClick={createForm.open} />
        </div>
        <HubCardGrid />
      </div>
    </section>
  );
}
