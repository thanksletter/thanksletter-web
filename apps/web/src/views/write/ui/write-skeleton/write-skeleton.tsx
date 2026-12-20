import { Skeleton, SkeletonGroup } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { WRITE_TEXT } from '../../model/write-text';
import { ComposerProgress } from '../composer-form/composer-progress';
import styles from '../write-page.module.scss';

export function WriteSkeleton() {
  return (
    <AppShell topbar={<Topbar title="" />}>
      <div className={styles.composer}>
        <section className={styles.composerForm}>
          <SkeletonGroup label={WRITE_TEXT.draftLoading}>
            <ComposerProgress percent={50} />
            <div className={styles.question}>
              <Skeleton className={styles.questionTitle} width="70%" height={36} />
              <Skeleton height={240} />
            </div>
            <div className={cx(styles.question, styles.questionRow)}>
              <Skeleton width={48} height={20} />
              <Skeleton width={96} height={40} />
            </div>
            <div className={cx(styles.question, styles.questionRow)}>
              <Skeleton width={96} height={20} />
              <Skeleton width={40} height={40} />
            </div>
            <div className={styles.composerActions}>
              <Skeleton height={56} />
            </div>
          </SkeletonGroup>
        </section>
      </div>
    </AppShell>
  );
}
