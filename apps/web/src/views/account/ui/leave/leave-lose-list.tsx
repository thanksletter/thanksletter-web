import { HeartIcon, MailIcon, PersonIcon } from '@thanksletter/ui';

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
        저장한 연락처
      </LoseItem>
      <LoseItem className={styles.leaveLoseItem} icon={<HeartIcon />}>
        보낸 편지의
        <br />
        공개 링크
      </LoseItem>
    </ul>
  );
}
