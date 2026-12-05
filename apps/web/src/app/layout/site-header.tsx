import Image from 'next/image';
import Link from 'next/link';

import styles from './site-header.module.scss';

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <Image src="/brand/logo-mark.png" alt="" width={32} height={32} />
          Thanks Letter
        </Link>
      </div>
    </header>
  );
}
