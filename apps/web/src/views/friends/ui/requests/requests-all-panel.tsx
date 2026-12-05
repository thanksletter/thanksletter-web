import { classNames as cx } from '@thanksletter/utils';

import type { FriendRequest } from '@/entities/friend';

import styles from '../friends-page.module.scss';
import { RequestList } from './request-list';
import { RequestsSubhead } from './requests-subhead';

type RequestsAllPanelProps = { requests: FriendRequest[]; onBack: () => void };

export function RequestsAllPanel({ requests, onBack }: RequestsAllPanelProps) {
  return (
    <section
      className={cx(styles.peoplePanel, styles.peopleRequestsAll)}
      aria-labelledby="requests-all-title"
    >
      <RequestsSubhead onBack={onBack} />
      <RequestList requests={requests} />
    </section>
  );
}
