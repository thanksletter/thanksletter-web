import styles from '../auth.module.scss';

type HelpItemProps = { title: string; body: string };

export function HelpItem({ title, body }: HelpItemProps) {
  return (
    <li className={styles.authHelpItem}>
      <b className={styles.authHelpTitle}>{title}</b>
      {body}
    </li>
  );
}
