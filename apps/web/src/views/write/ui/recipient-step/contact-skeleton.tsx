import { Skeleton, SkeletonGroup, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { WRITE_TEXT } from '../../model/write-text';
import styles from '../write-page.module.scss';

const ROW_COUNT = 4;

export function ContactSkeleton() {
  return (
    <SkeletonGroup label={WRITE_TEXT.recipientsLoading}>
      <div className={cx(ui.list, styles.list)}>
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          <div key={index} className={cx(ui.listItem, styles.listItem)}>
            <Skeleton circle width={44} height={44} />
            <Skeleton width={96} height={16} />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
