import styles from '../account.module.scss';
import { ProfileAvatar } from './profile-avatar';
import { ProfileMeta } from './profile-meta';
import { ProfileNameLine } from './profile-name-line';
import { ProfileStatus } from './profile-status';
import { ProfileUid } from './profile-uid';

type AccountProfileProps = {
  name: string;
  uid?: string;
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
      {uid && <ProfileUid uid={uid} />}
      <ProfileAvatar name={name} />
      <div className={styles.accountProfileBody}>
        <ProfileNameLine name={name} onEdit={onEditName} />
        <ProfileStatus status={status} onEdit={onEditStatus} />
        <ProfileMeta />
      </div>
    </section>
  );
}
