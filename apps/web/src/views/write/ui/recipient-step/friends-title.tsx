import { WRITE_TEXT } from '../../model/write-text';
import styles from '../write-page.module.scss';

export function FriendsTitle() {
  return <h2 className={styles.friendsTitle}>{WRITE_TEXT.friendsTitle}</h2>;
}
