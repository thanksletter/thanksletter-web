import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from '../auth.module.scss';

type SkipLinkProps = { hidden: boolean; onSkip: () => void };

export function SkipLink({ hidden, onSkip }: SkipLinkProps) {
  return (
    <Link
      className={styles.authSkip}
      href={routes.home}
      hidden={hidden}
      onClick={(event) => {
        event.preventDefault();
        onSkip();
      }}
    >
      나중에 할게요
    </Link>
  );
}
