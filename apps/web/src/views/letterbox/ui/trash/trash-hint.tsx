import styles from './trash.module.scss';

export function TrashHint() {
  return (
    <p className={styles.trashHint}>
      삭제한 편지는 30일 동안 보관한 뒤 영구 삭제돼요. 내 편지함에서만 삭제되고, 보낸 사람의 기록은
      그대로 남아요.
    </p>
  );
}
