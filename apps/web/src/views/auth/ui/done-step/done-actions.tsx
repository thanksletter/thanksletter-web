import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from '../auth.module.scss';

type DoneActionsProps = { welcome: boolean };

export function DoneActions({ welcome }: DoneActionsProps) {
  return (
    <>
      <div className={ui.dockRow} hidden={welcome}>
        <Link className={cx(ui.btn, styles.btn, ui.ghost)} href={routes.letterbox}>
          편지함 보기
        </Link>
        <Link className={cx(ui.btn, styles.btn, ui.primary)} href={routes.write}>
          편지 쓰기
        </Link>
      </div>
      <Link
        className={cx(ui.btn, styles.btn, ui.block, ui.primary)}
        href={routes.home}
        hidden={!welcome}
      >
        시작하기
      </Link>
    </>
  );
}
