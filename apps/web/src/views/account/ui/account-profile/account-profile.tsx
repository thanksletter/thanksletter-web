import { Avatar } from '@thanksletter/ui';

import styles from '../account.module.scss';
import { ProfileMeta } from './profile-meta';
import { ProfileNameLine } from './profile-name-line';
import { ProfileStatus } from './profile-status';

type AccountProfileProps = {
  name: string;
  uid?: number;
  status: string;
  onEditName: () => void;
  onEditStatus: () => void;
};

export function AccountProfile({
  name,
  uid,
  status,
  onEditName,
  onEditStatus,
}: AccountProfileProps) {
  return (
    <section className={styles.accountProfile}>
      {uid !== undefined && <span className={styles.accountUid}>#{uid}</span>}
      <Avatar tone={4} className={styles.accountAvatar}>
        {name.slice(0, 1)}
      </Avatar>
      <div className={styles.accountProfileBody}>
        <ProfileNameLine name={name} onEdit={onEditName} />
        <ProfileStatus status={status} onEdit={onEditStatus} />
        <ProfileMeta />
      </div>
    </section>
  );
}
