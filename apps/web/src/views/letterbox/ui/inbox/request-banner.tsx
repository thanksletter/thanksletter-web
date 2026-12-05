import { ChevronIcon } from '@thanksletter/ui';
import Link from 'next/link';

import { type FriendRequest } from '@/entities/friend';
import { routes } from '@/shared/config/routes';

import { requestText } from '../../model/letterbox';
import styles from '../letterbox.module.scss';

type RequestBannerProps = { requests: FriendRequest[] };

export function RequestBanner({ requests }: RequestBannerProps) {
  return (
    <Link className={styles.inboxRequest} href={routes.friends} hidden={requests.length === 0}>
      <span className={styles.inboxRequestText}>{requestText(requests)}</span>
      <span className={styles.inboxRequestLink}>
        보기
        <ChevronIcon className={styles.inboxRequestChevron} />
      </span>
    </Link>
  );
}
