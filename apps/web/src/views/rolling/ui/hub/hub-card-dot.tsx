import styles from '../rolling.module.scss';

type HubCardDotProps = { color: string };

export function HubCardDot({ color }: HubCardDotProps) {
  return <span className={styles.paperCardDot} data-color={color} />;
}
