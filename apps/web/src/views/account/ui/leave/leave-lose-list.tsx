import { MailIcon, NoteFoldIcon, PersonIcon } from '@thanksletter/ui';

import styles from '../account.module.scss';
import { LoseItem } from '../shared/lose-item';

export function LeaveLoseList() {
  return (
    <ul className={styles.leaveLose}>
      <LoseItem className={styles.leaveLoseItem} icon={<MailIcon />}>
        받은 편지와
        <br />
        보낸 편지
      </LoseItem>
      <LoseItem className={styles.leaveLoseItem} icon={<PersonIcon />}>
        친구 목록
      </LoseItem>
      <LoseItem className={styles.leaveLoseItem} icon={<NoteFoldIcon />}>
        내 롤링 페이퍼
      </LoseItem>
    </ul>
  );
}
