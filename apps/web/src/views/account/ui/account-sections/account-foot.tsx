import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from '../account.module.scss';
import { MetaSeparator } from '../account-profile/meta-separator';

type AccountFootProps = { onLogout: () => void };

export function AccountFoot({ onLogout }: AccountFootProps) {
  return (
    <footer className={styles.accountFoot}>
      <p className={styles.accountFootActions}>
        <button className={styles.accountTextBtn} type="button" onClick={onLogout}>
          로그아웃
        </button>
        <MetaSeparator />
        <Link className={styles.accountTextBtn} href={routes.accountLeave}>
          탈퇴
        </Link>
      </p>
      <p className={styles.accountVersion}>Thanks Letter 버전 0.1.0</p>
    </footer>
  );
}
