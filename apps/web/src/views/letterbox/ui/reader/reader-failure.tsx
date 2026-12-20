import { ErrorFallback } from '@thanksletter/ui/async-boundary';

import styles from '../letterbox.module.scss';

type ReaderFailureProps = { onRetry: () => void };

export function ReaderFailure({ onRetry }: ReaderFailureProps) {
  return (
    <div className={styles.inboxFailure}>
      <ErrorFallback title="편지를 불러오지 못했어요" onRetry={onRetry} />
    </div>
  );
}
