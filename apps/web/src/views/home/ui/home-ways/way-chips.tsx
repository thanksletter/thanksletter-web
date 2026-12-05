import styles from '../home-page.module.scss';

type WayChipsProps = {
  chip: string;
  ratio: string;
};

export function WayChips({ chip, ratio }: WayChipsProps) {
  return (
    <p className={styles.wayChips}>
      <span className={styles.chip}>{chip}</span>
      <span className={styles.chipSub}>{ratio}</span>
    </p>
  );
}
