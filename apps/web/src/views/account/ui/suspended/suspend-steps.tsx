import { SUSPEND_STEPS } from '../../model/suspension';
import styles from '../account.module.scss';

type SuspendStepsProps = { level: number };

export function SuspendSteps({ level }: SuspendStepsProps) {
  return (
    <ol className={styles.suspendSteps}>
      {SUSPEND_STEPS.map((step, index) => (
        <li
          key={step}
          className={styles.suspendStep}
          data-step={index + 1}
          aria-current={level === index + 1 ? 'step' : undefined}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
