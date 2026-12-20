import { useQuery } from '@tanstack/react-query';

import { myProfileQuery } from '@/entities/user';

import { joinedText } from '../../model/joined-text';
import styles from '../account.module.scss';

export function ProfileMeta() {
  const { data: profile } = useQuery(myProfileQuery());
  const joined = joinedText(profile?.joinedAt);
  if (!joined) return null;
  return (
    <p className={styles.accountMeta}>
      <span>{joined}</span>
    </p>
  );
}
