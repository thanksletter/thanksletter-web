import type { FriendRequest } from '@/entities/friend';

import styles from '../friends-page.module.scss';
import { RequestList } from './request-list';
import { RequestPreviewHead } from './request-preview-head';

const PREVIEW_REQUESTS = 2;

type RequestPreviewProps = { requests: FriendRequest[]; onShowAll: () => void };

export function RequestPreview({ requests, onShowAll }: RequestPreviewProps) {
  return (
    <div className={styles.peopleRequests}>
      <RequestPreviewHead
        count={requests.length}
        showAll={requests.length > PREVIEW_REQUESTS}
        onShowAll={onShowAll}
      />
      <RequestList requests={requests.slice(0, PREVIEW_REQUESTS)} />
    </div>
  );
}
