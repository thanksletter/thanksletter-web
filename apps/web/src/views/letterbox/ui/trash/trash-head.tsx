import styles from './trash.module.scss';

type TrashHeadProps = { loaded: number; hasMore: boolean; onClear: () => void };

export function TrashHead({ loaded, hasMore, onClear }: TrashHeadProps) {
  return (
    <div className={styles.trashHead} hidden={loaded === 0}>
      <p className={styles.trashTotal}>
        {hasMore ? '불러온 편지 ' : '편지 '}
        <b>{loaded}</b>통
      </p>
      <button className={styles.trashClear} type="button" onClick={onClear}>
        비우기
      </button>
    </div>
  );
}
