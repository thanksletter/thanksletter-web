import { Skeleton, SkeletonGroup } from '@thanksletter/ui';
import { ErrorFallback } from '@thanksletter/ui/async-boundary';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../friends-page.module.scss';

const ROW_COUNT = 4;

type FriendsPendingProps = { failed: boolean; onRetry: () => void };

export function FriendsPending({ failed, onRetry }: FriendsPendingProps) {
  return (
    <section className={cx(styles.peoplePanel, styles.peopleFriends)} aria-label="친구">
      {failed ? (
        <ErrorFallback title="친구 목록을 불러오지 못했어요" onRetry={onRetry} />
      ) : (
        <SkeletonGroup label="친구 목록을 불러오는 중이에요.">
          <div className={styles.peopleList}>
            {Array.from({ length: ROW_COUNT }, (_, index) => (
              <div key={index} className={styles.peopleRow}>
                <Skeleton circle width={44} height={44} />
                <Skeleton width={96} height={16} />
              </div>
            ))}
          </div>
        </SkeletonGroup>
      )}
    </section>
  );
}
