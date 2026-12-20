import styles from '../account.module.scss';

type ProfileAvatarMenuProps = { onPick: () => void; onReset: () => void };

export function ProfileAvatarMenu({ onPick, onReset }: ProfileAvatarMenuProps) {
  return (
    <div className={styles.accountAvatarMenu} role="menu">
      <button
        className={styles.accountAvatarMenuItem}
        type="button"
        role="menuitem"
        onClick={onPick}
      >
        사진 변경
      </button>
      <button
        className={styles.accountAvatarMenuItem}
        type="button"
        role="menuitem"
        onClick={onReset}
      >
        기본으로 되돌리기
      </button>
    </div>
  );
}
