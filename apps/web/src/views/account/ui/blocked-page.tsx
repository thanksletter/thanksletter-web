'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useDemoSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import styles from './account.module.scss';
import { BlockedList } from './blocked/blocked-list';

export function BlockedPage() {
  const ready = useClientReady();
  const session = useDemoSession();
  return (
    <AppShell
      mainClassName={styles.accountMain}
      topbar={<Topbar title="차단 관리" back={routes.account} />}
    >
      <div className={styles.account}>
        <h1 className={cx(ui.pageTitle, styles.accountTitle)}>차단 관리</h1>
        <section className={styles.accountList}>
          {ready && <BlockedList key={session?.userSeq} />}
        </section>
        <p className={styles.accountHint}>
          차단한 사람의 편지는 받지 않아요. 차단을 해제하면 다시 받을 수 있어요.
        </p>
      </div>
    </AppShell>
  );
}
