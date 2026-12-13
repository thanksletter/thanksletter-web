import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from '../letter-page.module.scss';

export function GiftBrand() {
  return (
    <Link className={cx(ui.brand, styles.giftBrand)} href={routes.home}>
      Thanks<span className={ui.dot}>.</span>
    </Link>
  );
}
