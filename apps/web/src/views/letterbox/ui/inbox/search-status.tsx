import styles from '../letterbox.module.scss';

type SearchStatusProps = {
  status: { loading: boolean; failed: boolean; retry: () => void };
};

export function SearchStatus({ status }: SearchStatusProps) {
  if (status.failed) {
    return (
      <div className={styles.inboxSearchEmpty} role="alert">
        <p>편지를 검색하지 못했어요</p>
        <button type="button" onClick={status.retry}>
          다시 검색
        </button>
      </div>
    );
  }
  return (
    <p className={styles.inboxSearchEmpty} role="status" hidden={!status.loading}>
      {status.loading ? '편지를 찾는 중이에요' : ''}
    </p>
  );
}
