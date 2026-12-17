'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import { useRouter } from 'next/navigation';

import { takeReturnTo } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import styles from '../auth.module.scss';

export function WelcomeActions() {
  const router = useRouter();
  return (
    <button
      className={cx(ui.btn, styles.btn, ui.block, ui.primary)}
      type="button"
      onClick={() => router.replace(takeReturnTo() ?? routes.home)}
    >
      시작하기
    </button>
  );
}
