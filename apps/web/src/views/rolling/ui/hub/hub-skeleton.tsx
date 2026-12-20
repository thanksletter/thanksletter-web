import { Skeleton, SkeletonGroup } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

const CARD_COUNT = 3;

export function HubSkeleton() {
  return (
    <SkeletonGroup label="롤링 페이퍼를 불러오는 중이에요.">
      <div className={styles.paperHubGrid}>
        {Array.from({ length: CARD_COUNT }, (_, index) => (
          <div key={index} className={styles.paperCard}>
            <Skeleton className={styles.paperCardPreview} height={110} />
            <Skeleton width="60%" height={20} />
            <Skeleton width="40%" height={16} />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
