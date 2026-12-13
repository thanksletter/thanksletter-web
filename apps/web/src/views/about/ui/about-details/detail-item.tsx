import styles from '../about-page.module.scss';

type DetailItemProps = {
  text: string;
};

export function DetailItem({ text }: DetailItemProps) {
  return <li className={styles.aboutDetail}>{text}</li>;
}
