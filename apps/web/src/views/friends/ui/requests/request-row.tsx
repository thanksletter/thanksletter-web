'use client';

import { PersonAvatar } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { FriendRequest } from '@/entities/friend';

import { useFriendsApi } from '../../model/friends-context';
import { requestSub } from '../../model/request-text';
import { PersonBody } from '../common/person-body';
import styles from '../friends-page.module.scss';
import { RequestActions } from './request-actions';

type RequestRowProps = { request: FriendRequest };

export function RequestRow({ request }: RequestRowProps) {
  const api = useFriendsApi();
  return (
    <div className={cx(styles.peopleRow, styles.peopleRequest)}>
      <button
        className={styles.peopleOpen}
        type="button"
        aria-label={`${request.name} 님 정보 보기`}
        onClick={() => api.onOpenRequest(request)}
      >
        <PersonAvatar name={request.name} tone={request.tone} photo={request.photo} />
        <PersonBody name={request.name} sub={requestSub(request)} />
      </button>
      <RequestActions
        busy={api.isAnswering(request.id)}
        onAccept={() => api.onAccept(request)}
        onReject={() => api.onReject(request)}
      />
    </div>
  );
}
