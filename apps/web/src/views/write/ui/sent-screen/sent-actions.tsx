import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from '../write-page.module.scss';

type SentActionsProps = { onRestart: () => void };

export function SentActions({ onRestart }: SentActionsProps) {
  return (
    <div className={styles.composerSentActions}>
      <Link className={cx(ui.btn, styles.btn, ui.ghost)} href={`${routes.letterbox}?tab=sent`}>
        편지함으로
      </Link>
      <button className={cx(ui.btn, styles.btn, ui.primary)} type="button" onClick={onRestart}>
        한 통 더 쓰기
      </button>
    </div>
  );
}
