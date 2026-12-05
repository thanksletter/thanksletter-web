import styles from './request-dialog.module.scss';

type RequestFactProps = { label: string; value: string };

export function RequestFact({ label, value }: RequestFactProps) {
  return (
    <div className={styles.fact}>
      <dt className={styles.factLabel}>{label}</dt>
      <dd className={styles.factValue}>{value}</dd>
    </div>
  );
}
