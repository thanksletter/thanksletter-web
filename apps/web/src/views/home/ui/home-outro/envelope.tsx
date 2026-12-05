import styles from '../home-page.module.scss';
import { EnvelopeFolds } from './envelope-folds';
import { EnvelopeLetter } from './envelope-letter';
import { EnvelopeSparkles } from './envelope-sparkles';

export function Envelope() {
  return (
    <div className={styles.envelope} aria-hidden="true">
      <span className={styles.envelopeBack} />
      <span className={styles.envelopeFlap} />
      <EnvelopeLetter />
      <span className={styles.envelopeFront} />
      <EnvelopeSparkles />
      <EnvelopeFolds />
    </div>
  );
}
