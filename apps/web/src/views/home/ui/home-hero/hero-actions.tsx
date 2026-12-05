import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { StartWritingButton } from '@/features/start-writing';
import { routes } from '@/shared/config/routes';

import styles from '../home-page.module.scss';

export function HeroActions() {
  return (
    <div className={styles.heroActions}>
      <StartWritingButton className={styles.pill}>편지 작성</StartWritingButton>
      <Link className={cx(styles.pill, styles.pillGhost)} href={routes.rolling}>
        롤링 페이퍼 작성
      </Link>
    </div>
  );
}
