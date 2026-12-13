import { HeartMarkIcon } from '@thanksletter/ui';

import type { FriendAddView } from '@/entities/friend';

import styles from '../letter-page.module.scss';
import { FriendRequestButton } from './friend-request-button';

type GiftHeadProps = {
  fromName: string;
  toName: string;
  friend: FriendAddView;
  onRequestFriend: () => void;
};

export function GiftHead({ fromName, toName, friend, onRequestFriend }: GiftHeadProps) {
  return (
    <section className={styles.giftHead}>
      <span className={styles.giftStamp}>
        <HeartMarkIcon className={styles.giftHeart} />
      </span>
      <p className={styles.giftFrom}>
        <span>{fromName}</span> 님이 감사 편지를 보냈어요
      </p>
      <h1 className={styles.giftTitle}>
        <span>{toName}</span> 님, 고마워요
      </h1>
      <FriendRequestButton view={friend} onRequest={onRequestFriend} />
    </section>
  );
}
