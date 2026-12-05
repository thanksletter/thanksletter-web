import { CloseIcon, ui } from '@thanksletter/ui';

import styles from '../friends-page.module.scss';

type FriendAddHeadProps = { onClose: () => void };

export function FriendAddHead({ onClose }: FriendAddHeadProps) {
  return (
    <div className={styles.friendAddHead}>
      <h2 className={ui.sheetTitle} id="friend-add-title">
        친구 추가
      </h2>
      <button className={styles.friendAddClose} type="button" aria-label="닫기" onClick={onClose}>
        <CloseIcon />
      </button>
    </div>
  );
}
