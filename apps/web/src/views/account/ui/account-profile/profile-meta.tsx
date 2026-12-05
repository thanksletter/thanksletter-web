import { CheckIcon } from '@thanksletter/ui';
import Link from 'next/link';
import { useState } from 'react';

import { isVerified, JOINED } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import styles from '../account.module.scss';
import { MetaSeparator } from './meta-separator';

export function ProfileMeta() {
  const [verified] = useState(isVerified);
  return (
    <p className={styles.accountMeta}>
      <span className={styles.accountVerified} hidden={!verified}>
        <CheckIcon className={styles.accountVerifiedIcon} />
        번호 인증 완료
      </span>
      <Link className={styles.accountVerify} href={`${routes.verify}?from=load`} hidden={verified}>
        번호 인증하기
      </Link>
      <MetaSeparator />
      <span>{JOINED}</span>
    </p>
  );
}
