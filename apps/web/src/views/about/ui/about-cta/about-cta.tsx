import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { StartWritingButton } from '@/features/start-writing';

import styles from '../about-page.module.scss';

export function AboutCta() {
  return (
    <section className={styles.aboutCta}>
      <p className={styles.aboutCtaTitle}>
        고마운 사람,
        <br />한 명만 떠올려 보세요
      </p>
      <StartWritingButton className={cx(ui.btn, ui.primary, styles.aboutCtaButton)} type="button">
        시작하기
      </StartWritingButton>
    </section>
  );
}
