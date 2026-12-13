import styles from './async-boundary.module.scss';

type LoadingFallbackProps = {
  label?: string;
};

export function LoadingFallback({ label = '불러오는 중' }: LoadingFallbackProps) {
  return (
    <div role="status" className={styles.loading}>
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  );
}
