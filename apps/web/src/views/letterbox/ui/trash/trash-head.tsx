import styles from './trash.module.scss';

type TrashHeadProps = { total: number; onClear: () => void };

export function TrashHead({ total, onClear }: TrashHeadProps) {
  return (
    <div className={styles.trashHead} hidden={total === 0}>
      <p className={styles.trashTotal}>
        편지 <b>{total}</b>통
      </p>
      <button className={styles.trashClear} type="button" onClick={onClear}>
        비우기
      </button>
    </div>
  );
}
