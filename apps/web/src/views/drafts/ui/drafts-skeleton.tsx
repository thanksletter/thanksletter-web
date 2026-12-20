import { Skeleton, SkeletonGroup } from '@thanksletter/ui';

import { DRAFTS_TEXT } from '../model/drafts-text';
import styles from './drafts.module.scss';

export function DraftsSkeleton() {
  return (
    <div className={styles.draftsSkeleton}>
      <SkeletonGroup label={DRAFTS_TEXT.loading}>
        {[0, 1, 2].map((key) => (
          <div key={key}>
            <Skeleton width="40%" height={20} />
            <Skeleton width="80%" height={16} />
          </div>
        ))}
      </SkeletonGroup>
    </div>
  );
}
