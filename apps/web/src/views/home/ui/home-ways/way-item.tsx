import styles from '../home-page.module.scss';
import { CheckIcon } from '../icons/check-icon';

type WayItemProps = {
  text: string;
};

export function WayItem({ text }: WayItemProps) {
  return (
    <li className={styles.wayItem}>
      <CheckIcon />
      {text}
    </li>
  );
}
