import styles from '../login.module.scss';

type LoginFeedItemProps = { who: string; line: string };

export function LoginFeedItem({ who, line }: LoginFeedItemProps) {
  return (
    <li className={styles.loginFeedItem}>
      <span className={styles.loginFeedText}>
        <b className={styles.loginFeedWho}>{who}</b>
        <span className={styles.loginFeedLine}>{line}</span>
      </span>
    </li>
  );
}
