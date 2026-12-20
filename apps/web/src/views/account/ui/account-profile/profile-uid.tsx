'use client';

import { useToast } from '@thanksletter/ui/toast';

import { copyLink } from '@/shared/lib/clipboard';

import styles from '../account.module.scss';

type ProfileUidProps = { uid: string };

export function ProfileUid({ uid }: ProfileUidProps) {
  const toast = useToast();
  const copy = async () => {
    const copied = await copyLink(uid);
    toast.show(copied ? 'UID를 복사했어요.' : 'UID를 복사하지 못했어요. 직접 적어 주세요.');
  };
  return (
    <button
      className={styles.accountUid}
      type="button"
      aria-label={`UID ${uid} 복사`}
      onClick={() => void copy()}
    >
      #{uid}
    </button>
  );
}
