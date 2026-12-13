import styles from '../auth.module.scss';
import { Envelope } from './envelope';
import { Spark } from './spark';

const SPARKS = ['sparkA', 'sparkB', 'sparkC', 'sparkD', 'sparkE'] as const;

export function WelcomeVisual() {
  return (
    <div className={styles.welcomeVisual} aria-hidden="true">
      <Envelope />
      {SPARKS.map((variant) => (
        <Spark key={variant} variant={variant} />
      ))}
    </div>
  );
}
