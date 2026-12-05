import styles from '../rolling.module.scss';

type SwatchButtonProps = { color: string; label: string; checked: boolean; onClick: () => void };

export function SwatchButton({ color, label, checked, onClick }: SwatchButtonProps) {
  return (
    <button
      className={styles.paperSwatch}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={label}
      data-color={color}
      onClick={onClick}
    />
  );
}
