import { LoadingFallback } from '@thanksletter/ui/async-boundary';

import styles from './fallback.module.scss';

export default function Loading() {
  return (
    <main className={styles.main}>
      <LoadingFallback />
    </main>
  );
}
