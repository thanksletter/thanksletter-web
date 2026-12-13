import styles from '../auth.module.scss';
import { SmsPreview } from './sms-preview';

export function CodeArt() {
  return (
    <div className={styles.authArt} data-view="code" aria-hidden="true">
      <div className={styles.authGlow} />
      <SmsPreview />
    </div>
  );
}
