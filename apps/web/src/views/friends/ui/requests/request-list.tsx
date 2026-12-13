import type { FriendRequest } from '@/entities/friend';

import styles from '../friends-page.module.scss';
import { RequestRow } from './request-row';

type RequestListProps = { requests: FriendRequest[] };

export function RequestList({ requests }: RequestListProps) {
  return (
    <div className={styles.peopleList}>
      {requests.map((request) => (
        <RequestRow key={request.id} request={request} />
      ))}
    </div>
  );
}
