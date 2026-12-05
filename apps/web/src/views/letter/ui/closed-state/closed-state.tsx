import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { routes } from '@/shared/config/routes';

import { GiftBar } from '../gift-bar/gift-bar';
import styles from '../letter-page.module.scss';

type ClosedStateProps = { icon: ReactNode; title: ReactNode; body: string };

export function ClosedState({ icon, title, body }: ClosedStateProps) {
  return (
    <div className={styles.gift} data-closed="">
      <GiftBar />
      <section className={ui.state}>
        <span className={ui.stateMark}>{icon}</span>
        <h1 className={ui.stateTitle}>{title}</h1>
        <p className={ui.stateBody}>{body}</p>
        <div className={ui.stateActions}>
          <Link className={cx(ui.btn, ui.medium, ui.ghost)} href={routes.home}>
            Thanks Letter 둘러보기
          </Link>
        </div>
      </section>
    </div>
  );
}
