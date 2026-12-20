import styles from '../account.module.scss';

type ProfileNameLineProps = { name: string; uid?: number; onEdit: () => void };

export function ProfileNameLine({ name, uid, onEdit }: ProfileNameLineProps) {
  return (
    <p className={styles.accountNameLine}>
      <span className={styles.accountName}>
        <span>{name}</span>
        {uid !== undefined && <span className={styles.accountUid}>#{uid}</span>} 님
      </span>
      <button className={styles.accountTextBtn} type="button" onClick={onEdit}>
        이름 수정하기
      </button>
    </p>
  );
}
