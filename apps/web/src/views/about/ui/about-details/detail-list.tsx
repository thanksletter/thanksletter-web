import styles from '../about-page.module.scss';
import { DetailItem } from './detail-item';

type DetailListProps = {
  items: string[];
};

export function DetailList({ items }: DetailListProps) {
  return (
    <ul className={styles.aboutDetails}>
      {items.map((item) => (
        <DetailItem key={item} text={item} />
      ))}
    </ul>
  );
}
