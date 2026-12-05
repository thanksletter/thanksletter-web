import styles from '../account.module.scss';

type ProfileNameLineProps = { name: string; onEdit: () => void };

export function ProfileNameLine({ name, onEdit }: ProfileNameLineProps) {
  return (
    <p className={styles.accountNameLine}>
      <span className={styles.accountName}>
        <span>{name}</span> 님
      </span>
      <button className={styles.accountTextBtn} type="button" onClick={onEdit}>
        이름 수정하기
      </button>
    </p>
  );
}
