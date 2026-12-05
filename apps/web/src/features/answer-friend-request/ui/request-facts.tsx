import type { FriendRequest } from '@/entities/friend';

import { letterText, mutualText } from '../model/request-text';
import styles from './request-dialog.module.scss';
import { RequestFact } from './request-fact';

type RequestFactsProps = { request: FriendRequest };

export function RequestFacts({ request }: RequestFactsProps) {
  return (
    <dl className={styles.facts}>
      <RequestFact label="주고받은 편지" value={letterText(request.letters)} />
      <RequestFact label="함께 아는 친구" value={mutualText(request.mutual)} />
      <RequestFact label="가입" value={request.joined} />
      <RequestFact label="요청한 날" value={request.date} />
    </dl>
  );
}
