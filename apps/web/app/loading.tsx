import { LoadingFallback } from '@thanksletter/ui/async-boundary';

import styles from './fallback.module.css';

export default function Loading() {
  return (
    <main className={styles.main}>
      <LoadingFallback />
    </main>
  );
}
