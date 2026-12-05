import styles from '../friends-page.module.scss';

type FriendCountLabelProps = { total: number };

export function FriendCountLabel({ total }: FriendCountLabelProps) {
  return (
    <div className={styles.peopleSectionHead}>
      <p className={styles.peopleLabel}>
        친구 <span className={styles.peopleLabelTotal}>{total}</span>
      </p>
    </div>
  );
}
