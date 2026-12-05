import styles from '../policy-page.module.scss';

type PolicyListProps = {
  items: string[];
};

export function PolicyList({ items }: PolicyListProps) {
  return (
    <ol className={styles.policyList}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  );
}
